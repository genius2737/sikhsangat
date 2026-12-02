<#
Sangat Saathi: one sequential workflow for the long checks (app tests, timing audit, script and meaning check, one
item per Library track). Windows PowerShell 5.1.

  Start (or resume) in this window:   powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1
  Start hidden in the background:      ...workflow.ps1 -Background
  Progress:                            ...workflow.ps1 -Action Status
  Stop after the current item:         ...workflow.ps1 -Action Stop
  Report only:                         ...workflow.ps1 -Action Report
  Start again from nothing:            ...workflow.ps1 -Action Reset   (keeps the old state as state.<time>.json)

What it is: a runner. It runs the commands in the manifest (scripts/workflow/manifest.cjs) one at a time, records each
item's result, and can stop and resume. It is not an AI and corrects nothing by itself: the commands are the app's own
tests and audits. It keeps running only while this computer is on and the window (or the hidden process) is alive;
nothing runs after the computer sleeps or shuts down. No credentials are read, stored or logged.

Files (outside the repo, in -StateDir): manifest.json, state.json (checkpoint after every item), workflow.log,
out\<item>.txt (each item's output), report.md, workflow.lock (the running copy's PID), stop.flag.
#>
param(
  [ValidateSet('Run', 'Status', 'Stop', 'Report', 'Reset')] [string] $Action = 'Run',
  [string] $StateDir = 'C:\Users\Welcome\sangat-saathi-work\workflow-state\app-complete',
  [string] $Manifest = '',          # a ready manifest instead of building one (used by the tests)
  [string] $Only = '',              # run only items whose id starts with this (e.g. check: or track:)
  [int] $MaxRetries = 2,            # tries after the first, per item, then it is marked failed
  [int] $MaxInterrupts = 3,         # an item whose try was cut off this many times (the run broke) is marked failed
  [int] $Limit = 0,                 # stop after this many items in this run (0: no limit)
  [switch] $NoHeavy,                # leave out the smoke and browser tests
  [switch] $Background              # start a hidden copy of this script and return
)

$ErrorActionPreference = 'Stop'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
New-Item -ItemType Directory -Force -Path $StateDir | Out-Null
$OutDir = Join-Path $StateDir 'out'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$StatePath = Join-Path $StateDir 'state.json'
$LogPath = Join-Path $StateDir 'workflow.log'
$LockPath = Join-Path $StateDir 'workflow.lock'
$StopPath = Join-Path $StateDir 'stop.flag'
$ManifestPath = Join-Path $StateDir 'manifest.json'
$ReportPath = Join-Path $StateDir 'report.md'

function Write-Log([string] $msg) {
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Add-Content -Path $LogPath -Value $line -Encoding UTF8
  Write-Host $line
}

function ConvertTo-Hash($obj) {
  if ($null -eq $obj) { return $null }
  if ($obj -is [System.Collections.IDictionary]) { return $obj }
  if ($obj -is [string] -or $obj -is [ValueType]) { return $obj }
  # Arrays first: in 5.1 "-is [PSCustomObject]" is true for any wrapped object, arrays included.
  if ($obj -is [System.Collections.IEnumerable]) { return , @($obj | ForEach-Object { ConvertTo-Hash $_ }) }
  $h = @{}
  foreach ($p in $obj.PSObject.Properties) { $h[$p.Name] = ConvertTo-Hash $p.Value }
  return $h
}

function Read-Json([string] $p) { ConvertTo-Hash ((Get-Content -Raw -Encoding UTF8 -Path $p) | ConvertFrom-Json) }

# The checkpoint: written to a temporary file, then moved over the old one, so a crash never leaves half a file.
function Save-State($state) {
  $tmp = "$StatePath.tmp"
  ($state | ConvertTo-Json -Depth 6) | Set-Content -Path $tmp -Encoding UTF8
  Move-Item -Force -Path $tmp -Destination $StatePath
}

function Get-Counts($state) {
  $c = @{ pending = 0; running = 0; done = 0; failed = 0; skipped = 0 }
  foreach ($k in $state.items.Keys) { $c[$state.items[$k].status] += 1 }
  return $c
}

function Test-Alive([int] $procId) {
  try { $null = Get-Process -Id $procId -ErrorAction Stop; return $true } catch { return $false }
}

function Write-Report($state, $plan) {
  $c = Get-Counts $state
  $lines = @('# Workflow report', '', ('Written {0}. Manifest built {1}.' -f (Get-Date -Format 'yyyy-MM-dd HH:mm'), $plan.builtAt), '',
    '| State | Items |', '| --- | --- |')
  foreach ($k in 'done', 'failed', 'skipped', 'pending', 'running') { $lines += ('| {0} | {1} |' -f $k, $c[$k]) }
  $outcomes = @{}
  foreach ($k in $state.items.Keys) { $o = $state.items[$k].outcome; if ($o) { if (-not $outcomes.ContainsKey($o)) { $outcomes[$o] = 0 }; $outcomes[$o] += 1 } }
  if ($outcomes.Count) {
    $lines += '', '## Track timing results (structural, no listening)', '', '| Result | Tracks |', '| --- | --- |'
    foreach ($o in ($outcomes.Keys | Sort-Object)) { $lines += ('| {0} | {1} |' -f $o, $outcomes[$o]) }
  }
  $skips = @{}
  foreach ($k in $state.items.Keys) { $r = $state.items[$k].reason; if ($state.items[$k].status -eq 'skipped' -and $r) { if (-not $skips.ContainsKey($r)) { $skips[$r] = 0 }; $skips[$r] += 1 } }
  if ($skips.Count) {
    $lines += '', '## Skipped, with the reason', '', '| Reason | Items |', '| --- | --- |'
    foreach ($r in ($skips.Keys | Sort-Object)) { $lines += ('| {0} | {1} |' -f $r, $skips[$r]) }
  }
  $failed = @($state.items.Keys | Where-Object { $state.items[$_].status -eq 'failed' } | Sort-Object)
  if ($failed.Count) {
    $lines += '', '## Failed', ''
    foreach ($k in $failed) { $lines += ('- `{0}` after {1} tries: {2} (output: out\{3}.txt)' -f $k, $state.items[$k].attempts, $state.items[$k].lastError, ($k -replace '[^\w.-]', '_')) }
  }
  $lines += '', ('Exit: {0}' -f $(if ($c.failed) { 'some items failed' } elseif ($c.pending -or $c.running) { 'not finished (resume to go on)' } else { 'finished' }))
  $lines | Set-Content -Path $ReportPath -Encoding UTF8
}

# ---------- actions that do not run anything ----------
if ($Action -eq 'Stop') {
  Set-Content -Path $StopPath -Value (Get-Date -Format o) -Encoding UTF8
  Write-Host "Stop asked. The running copy stops after its current item. ($StopPath)"
  exit 0
}
if ($Action -eq 'Reset') {
  if (Test-Path $LockPath) { $l = Read-Json $LockPath; if (Test-Alive ([int]$l.pid)) { Write-Host "A copy is running (pid $($l.pid)). Stop it first."; exit 1 } }
  if (Test-Path $StatePath) { Move-Item $StatePath (Join-Path $StateDir ('state.{0}.json' -f (Get-Date -Format 'yyyyMMdd-HHmmss'))) }
  Write-Host 'State cleared; the next run starts from the first item.'
  exit 0
}
if ($Action -eq 'Status' -or $Action -eq 'Report') {
  if (-not (Test-Path $StatePath)) { Write-Host 'No run yet.'; exit 0 }
  $state = Read-Json $StatePath
  $c = Get-Counts $state
  $running = 'no'
  if (Test-Path $LockPath) { $l = Read-Json $LockPath; if (Test-Alive ([int]$l.pid)) { $running = "yes (pid $($l.pid), started $($l.started))" } }
  Write-Host ('Running: {0}' -f $running)
  Write-Host ('done {0}, failed {1}, skipped {2}, pending {3}, running {4} (of {5})' -f $c.done, $c.failed, $c.skipped, $c.pending, $c.running, $state.items.Count)
  if ($state.current) { Write-Host ('Now: {0}' -f $state.current) }
  if ($Action -eq 'Report' -and (Test-Path $ManifestPath)) { Write-Report $state (Read-Json $ManifestPath); Write-Host "Report: $ReportPath" }
  exit 0
}

# ---------- background start ----------
if ($Background) {
  $argList = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-StateDir', "`"$StateDir`"", '-MaxRetries', $MaxRetries)
  if ($Manifest) { $argList += '-Manifest', "`"$Manifest`"" }
  if ($Only) { $argList += '-Only', $Only }
  if ($Limit) { $argList += '-Limit', $Limit }
  if ($NoHeavy) { $argList += '-NoHeavy' }
  $p = Start-Process -FilePath 'powershell.exe' -ArgumentList $argList -WindowStyle Hidden -PassThru
  Write-Host "Started in the background, pid $($p.Id). Progress: -Action Status. Stop: -Action Stop."
  exit 0
}

# ---------- run ----------
# Never two copies on the same state: a live lock refuses; a lock left by a copy that died is taken over.
if (Test-Path $LockPath) {
  $l = Read-Json $LockPath
  if (Test-Alive ([int]$l.pid) -and [int]$l.pid -ne $PID) { Write-Host "Already running (pid $($l.pid), started $($l.started)). Not starting a second copy."; exit 3 }
  Write-Log "Lock from pid $($l.pid) is stale (that process is gone); taking over."
}
(@{ pid = $PID; started = (Get-Date -Format o) } | ConvertTo-Json) | Set-Content -Path $LockPath -Encoding UTF8
if (Test-Path $StopPath) { Remove-Item $StopPath -Force }

$code = 2   # stays 2 if the run itself breaks (bad manifest, unreadable state)
try {
  if ($Manifest) { Copy-Item -Force $Manifest $ManifestPath }
  else {
    $mArgs = @('scripts\workflow\manifest.cjs', '--out', $ManifestPath)
    if ($NoHeavy) { $mArgs += '--no-heavy' }
    Push-Location $Repo
    try { & node @mArgs | ForEach-Object { Write-Log $_ } } finally { Pop-Location }
    if ($LASTEXITCODE -ne 0) { throw "manifest.cjs failed ($LASTEXITCODE)" }
  }
  $plan = Read-Json $ManifestPath

  $state = if (Test-Path $StatePath) { Read-Json $StatePath } else { @{ items = @{}; startedAt = (Get-Date -Format o) } }
  if (-not $state.items) { $state.items = @{} }
  foreach ($it in $plan.items) {
    if (-not $state.items.ContainsKey($it.id)) { $state.items[$it.id] = @{ status = 'pending'; attempts = 0 } }
    # An item left "running" by a copy that stopped half way is run again.
    # The interrupted try is not counted, so an item stopped on its last try still gets that try (review finding).
    # But an item that keeps breaking the run (it crashes the PC, eats the memory) is not tried for ever: after
    # $MaxInterrupts interrupted tries it is failed (review finding 11, 2026-11-29).
    if ($state.items[$it.id].status -eq 'running') {
      $n = [int]$state.items[$it.id].interrupts + 1
      $state.items[$it.id].interrupts = $n
      if ($n -ge $MaxInterrupts) {
        $state.items[$it.id].status = 'failed'
        $state.items[$it.id].lastError = "interrupted $n times; not tried again"
        Write-Log "$($it.id) FAILED: it was interrupted $n times."
      } else {
        $state.items[$it.id].status = 'pending'
        $state.items[$it.id].attempts = [math]::Max(0, [int]$state.items[$it.id].attempts - 1)
        Write-Log "Resuming $($it.id) (it was interrupted, $n of $MaxInterrupts)."
      }
    }
  }
  Save-State $state
  $c = Get-Counts $state
  Write-Log ("Run starts: {0} items, {1} done, {2} failed, {3} skipped, {4} to do." -f $state.items.Count, $c.done, $c.failed, $c.skipped, $c.pending)

  $ran = 0
  foreach ($it in $plan.items) {
    if ($Only -and -not $it.id.StartsWith($Only)) { continue }
    $s = $state.items[$it.id]
    if ($s.status -ne 'pending') { continue }            # done, failed and skipped items are never run twice
    if (Test-Path $StopPath) { Write-Log 'Stop asked: stopping before the next item.'; break }
    if ($Limit -and $ran -ge $Limit) { Write-Log "Limit of $Limit items reached for this run."; break }

    if ($it.skip) { $s.status = 'skipped'; $s.reason = $it.skip; Save-State $state; continue }

    $safe = $it.id -replace '[^\w.-]', '_'
    $outFile = Join-Path $OutDir "$safe.txt"
    $errFile = Join-Path $OutDir "$safe.err.txt"
    $timeout = if ($it.timeoutSec) { [int]$it.timeoutSec } else { 600 }
    $ok = $false
    # Pending with its tries already used (state from an older run, or a lower -MaxRetries now): it has failed.
    if ($s.attempts -gt $MaxRetries) {
      $s.status = 'failed'
      if (-not $s.lastError) { $s.lastError = "no tries left ($($s.attempts) used, -MaxRetries $MaxRetries)" }
      Write-Log ("[{0}] FAILED: {1}" -f $it.id, $s.lastError)
      Save-State $state
      $ran += 1
      continue
    }
    while (-not $ok -and $s.attempts -le $MaxRetries) {
      $s.attempts += 1
      $s.status = 'running'; $s.startedAt = (Get-Date -Format o); $state.current = $it.id
      Save-State $state
      Write-Log ("[{0}] {1} (try {2})" -f $it.id, $it.title, $s.attempts)
      $sw = [Diagnostics.Stopwatch]::StartNew()
      # cmd /c runs npm (.cmd) and node the same way; below-normal priority keeps the PC usable.
      $p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/d', '/s', '/c', "`"$($it.cmd)`"" -WorkingDirectory $Repo -WindowStyle Hidden `
        -RedirectStandardOutput $outFile -RedirectStandardError $errFile -PassThru
      $null = $p.Handle   # PowerShell 5.1 loses ExitCode unless the handle is opened while the process runs
      try { $p.PriorityClass = 'BelowNormal' } catch {}
      if (-not $p.WaitForExit($timeout * 1000)) {
        try { & taskkill /PID $p.Id /T /F | Out-Null } catch {}
        $rc = 'timeout'
      } else { $p.WaitForExit(); $rc = $p.ExitCode }
      $sw.Stop()
      $s.durationSec = [math]::Round($sw.Elapsed.TotalSeconds, 1)
      if ($rc -eq 0) {
        $ok = $true
        $s.status = 'done'; $s.finishedAt = (Get-Date -Format o); $s.lastError = $null
        if ($it.outcome -eq 'json.result') {
          try { $s.outcome = (Read-Json $outFile).result } catch { $s.outcome = 'unreadable output' }
          # The command ran, but what it checked failed: a failed item (no retry, the answer would be the same).
          if ($s.outcome -eq 'fails' -or $s.outcome -eq 'unreadable output') {
            $s.status = 'failed'; $s.lastError = "check result: $($s.outcome)"
          }
        }
        Write-Log ("  done in {0} s{1}" -f $s.durationSec, $(if ($s.outcome) { " ($($s.outcome))" } else { '' }))
      } else {
        $tail = ''
        foreach ($f in $errFile, $outFile) { if (Test-Path $f) { $t = (Get-Content -Tail 3 -Path $f -ErrorAction SilentlyContinue) -join ' | '; if ($t) { $tail = $t; break } } }
        $msg = 'exit {0}: {1}' -f $rc, ($tail -replace '\s+', ' ')
        $s.lastError = $msg.Substring(0, [math]::Min(300, $msg.Length))
        if ($s.attempts -le $MaxRetries) {
          $s.status = 'pending'
          Write-Log ("  failed ({0}); trying again in 5 s" -f $s.lastError)
          Save-State $state
          Start-Sleep -Seconds 5
        } else {
          $s.status = 'failed'
          Write-Log ("  FAILED after {0} tries: {1}" -f $s.attempts, $s.lastError)
        }
      }
      Save-State $state
    }
    $ran += 1
  }
  $state.current = $null
  $state.lastRunEnded = (Get-Date -Format o)
  Save-State $state
  Write-Report $state $plan
  $c = Get-Counts $state
  Write-Log ("Run ends: done {0}, failed {1}, skipped {2}, pending {3}. Report: {4}" -f $c.done, $c.failed, $c.skipped, $c.pending, $ReportPath)
  if ($c.failed) { $code = 1 } else { $code = 0 }
} catch {
  # The run itself broke (bad manifest, unreadable state): exit 2, not 1 ("items failed").
  Write-Log ("Run stopped by an error: {0}" -f $_.Exception.Message)
  $code = 2
} finally {
  if (Test-Path $LockPath) { $l = Read-Json $LockPath; if ([int]$l.pid -eq $PID) { Remove-Item $LockPath -Force } }
}
exit $code
