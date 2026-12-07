<#
Word timing for the kirtan recordings, with the vocals separated first: one track at a time, safe to stop and resume.
It waits for the paath-only run (run-timing.ps1 -PlainPaathOnly) to finish before it does anything. Waiting is a
plain sleep in this process: no Claude, no tokens, nothing for any recording.

  -Action start               copy the scripts to TIMING_HOME\app-kirtan and run them there, hidden and detached, with -Deploy
  -Action status              is it running or waiting, what is it on, counts, time left
  -Action stop [-Now]         stop after the current track (or at once). Never touches the paath-only run.
  -Action run                 run in this window ( -Ids a,b  -Max n  -Deploy  -RetryFailed )

Checkpoints are TIMING_HOME\state\status\<id>.json, written after every track; starting again goes on from there.
Its own lock (state\kirtan.lock), STOP file (state\STOP-kirtan) and logs (logs\kirtan-*.log). A track is tried 3
times, then "failed". 5 failed tracks in a row, or no room or place for the stems, stops the run and writes why
into STATUS.md. Temporary stems are under TIMING_STEMS (L:\timing-work), one folder per track, deleted after it.
Only a track whose status is "aligned" is published (-Deploy). Source audio is only ever read.
#>
param(
  [ValidateSet('run', 'start', 'status', 'stop')][string]$Action = 'status',
  [string[]]$Ids, [int]$Max = 0, [int]$Threads = 4, [switch]$Deploy, [switch]$RetryFailed, [switch]$Now
)
$ErrorActionPreference = 'Stop'
$AppRoot = if ($env:TIMING_APPROOT) { $env:TIMING_APPROOT } else { 'I:\Gurbani App Data' }
$Work = if ($env:TIMING_HOME) { $env:TIMING_HOME } else { Join-Path $AppRoot 'timing' }
$Data = if ($env:TIMING_DATA) { $env:TIMING_DATA } else { Join-Path $AppRoot 'sangat-saathi-work\data\backend' }
$Backup = if ($env:TIMING_BACKUP) { $env:TIMING_BACKUP } else { Join-Path $AppRoot '_backup-timing' }
$Stems = if ($env:TIMING_STEMS) { $env:TIMING_STEMS } else { 'L:\timing-work' }
$Python = if ($env:TIMING_PYTHON) { $env:TIMING_PYTHON } else { Join-Path $Work 'venv\Scripts\python.exe' }
$SepPython = if ($env:TIMING_SEP_PYTHON) { $env:TIMING_SEP_PYTHON } else { Join-Path $Work 'sep-venv\Scripts\python.exe' }
$WaitSeconds = if ($env:TIMING_WAIT_SECONDS) { [int]$env:TIMING_WAIT_SECONDS } else { 60 }
$State = Join-Path $Work 'state'
$StatusDir = Join-Path $State 'status'
$Attempts = Join-Path $State 'attempts-kirtan'
$Logs = Join-Path $Work 'logs'
$Lock = Join-Path $State 'kirtan.lock'
$Stop = Join-Path $State 'STOP-kirtan'
$Current = Join-Path $State 'kirtan-current.json'
$PaathLock = Join-Path $State 'run.lock'
$MaxTries = 3
$MaxFailedInARow = 5
$MinFreeBytes = 2GB
foreach ($d in $State, $StatusDir, $Attempts, $Logs, (Join-Path $Logs 'track'), (Join-Path $Work 'tmp-kirtan'), (Join-Path $Work 'cache\numba-kirtan')) {
  New-Item -ItemType Directory -Force $d | Out-Null
}
# Everything the run writes stays on the work drive (the stems on theirs).
$env:TEMP = $env:TMP = Join-Path $Work 'tmp-kirtan'
$env:NUMBA_CACHE_DIR = Join-Path $Work 'cache\numba-kirtan'
$env:HF_HOME = Join-Path $Work 'cache\hf'
$env:HF_HUB_OFFLINE = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:PYTHONIOENCODING = 'utf-8'
$env:TIMING_STEMS = $Stems

function Add-Log([string]$File, [string]$Text) {
  $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Text
  Add-Content -Path (Join-Path $Logs $File) -Value $line -Encoding utf8
  Write-Host $line
}
function Read-Json([string]$Path) {
  if (-not (Test-Path $Path)) { return $null }
  try { Get-Content $Path -Raw -Encoding UTF8 | ConvertFrom-Json } catch { $null }
}
function Save-Json([string]$Path, $Object) {
  $tmp = "$Path.tmp"
  [IO.File]::WriteAllText($tmp, ($Object | ConvertTo-Json -Depth 4), (New-Object Text.UTF8Encoding $false))
  Move-Item -Force $tmp $Path
}
# The process holding a lock, only if it is still alive and is the same process (not a reused number).
function Get-LockOwner([string]$Path) {
  $l = Read-Json $Path
  if (-not $l) { return $null }
  $p = Get-Process -Id $l.pid -ErrorAction SilentlyContinue
  if ($p -and $p.StartTime.ToUniversalTime().Ticks -eq [long]$l.processStart) { return $l }
  return $null
}
function Enter-Lock {
  for ($k = 0; $k -lt 2; $k++) {
    try {
      $stream = [IO.File]::Open($Lock, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
      $mine = @{ pid = $PID; processStart = (Get-Process -Id $PID).StartTime.ToUniversalTime().Ticks; started = (Get-Date).ToString('s') } | ConvertTo-Json -Compress
      $bytes = [Text.Encoding]::UTF8.GetBytes($mine)
      $stream.Write($bytes, 0, $bytes.Length); $stream.Close()
      return $true
    } catch [IO.IOException] {
      if (Get-LockOwner $Lock) { return $false }
      Remove-Item -Force $Lock -ErrorAction SilentlyContinue  # left by a run that was killed
    }
  }
  return $false
}

function Get-Manifest {
  $manifest = Join-Path $Work 'manifest.csv'
  if (-not (Test-Path $manifest)) { throw 'No manifest.csv: run run-timing.ps1 -Action manifest first' }
  Import-Csv $manifest -Encoding UTF8
}

# Why the kirtan run must not work now, or nothing. The paath-only set is finished when no process holds its lock and
# every recording of it has a checkpoint; a run that was stopped or killed part way has not finished.
function Get-PaathWait {
  $owner = Get-LockOwner $PaathLock
  if ($owner) { return "waiting for the paath-only run (process $($owner.pid)) to finish" }
  $left = @(Get-Manifest | Where-Object {
      $_.id -notlike 'mehnga-*' -and $_.text -like 'BaniDB bani*' -and $_.category -notlike '*(sung)' -and $_.status -ne 'blocked' -and
      -not (Test-Path (Join-Path $StatusDir "$($_.id).json")) }).Count
  if ($left) { return "waiting: the paath-only run is not running and $left of its recordings are not done (start it: run-timing.ps1 -Action start -PlainPaathOnly)" }
  return $null
}
# $false: asked to stop while waiting.
function Wait-ForPaath {
  $said = ''
  while ($true) {
    if (Test-Path $Stop) { return $false }
    $why = Get-PaathWait
    if (-not $why) { if ($said) { Add-Log 'kirtan-progress.log' 'the paath-only run has finished' }; return $true }
    if ($why -ne $said) {
      Add-Log 'kirtan-progress.log' $why
      Save-Json $Current @{ waiting = $why; since = (Get-Date).ToString('s') }
      $said = $why
    }
    Start-Sleep -Seconds $WaitSeconds
  }
}

function Get-Queue {
  $rows = Get-Manifest | Where-Object { $_.category -eq 'kirtan' } | Sort-Object { [int]$_.order }
  if ($Ids) {
    $want = @($Ids | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    $rows = foreach ($i in $want) { $rows | Where-Object { $_.id -eq $i } }
  }
  foreach ($r in $rows) {
    $s = Read-Json (Join-Path $StatusDir "$($r.id).json")
    if (-not $s) {
      if ($r.status -ne 'blocked') { $r }
      continue
    }
    if ($s.status -eq 'blocked') { continue }
    # A result made without separating the vocals is made again. So is one that passed but was not published.
    $again = (-not $s.separated) -or ($Deploy -and $s.status -eq 'aligned' -and -not $s.published) -or ($RetryFailed -and $s.status -eq 'failed')
    if ($again) { $r }
  }
}

# Why no track can be run at all, or nothing.
function Get-Blocker {
  if (-not (Test-Path $SepPython)) { return "the vocal separator is not installed ($SepPython)" }
  try { New-Item -ItemType Directory -Force $Stems -ErrorAction Stop | Out-Null } catch { return "the folder for the temporary stems cannot be made ($Stems): $_" }
  foreach ($path in $Stems, $Work) {
    $drive = New-Object IO.DriveInfo ([IO.Path]::GetPathRoot((Resolve-Path $path).ProviderPath))
    if ($drive.AvailableFreeSpace -lt $MinFreeBytes) { return "less than $($MinFreeBytes / 1GB) GB free on $($drive.Name) (needed for stems and results)" }
  }
  return $null
}
function Stop-Blocked([string]$Why) {
  Add-Log 'kirtan-errors.log' "run stopped: $Why"
  $text = "`r`n## Kirtan timing run stopped ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))`r`n`r`n$Why`r`n`r`nDetails: ``$Logs\kirtan-errors.log``. After fixing it: ``run-kirtan.ps1 -Action start`` (add ``-RetryFailed`` to try failed tracks again)."
  Add-Content -Path (Join-Path $AppRoot 'STATUS.md') -Value $text -Encoding utf8
}
# Only this run's own per-track folders (12 hex letters, or a test id); anything else in the folder is left alone.
function Remove-Stems([string]$Id) {
  $folder = Join-Path $Stems $Id
  if ($Id -and (Test-Path $folder)) { Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue }
}

function Start-Run {
  if (-not (Enter-Lock)) { Write-Host "Already running (process $((Get-LockOwner $Lock).pid)). Not starting a second copy."; return 3 }
  try {
    # Low priority, inherited by python, ffmpeg and node; and keep Windows awake while this process lives.
    (Get-Process -Id $PID).PriorityClass = 'BelowNormal'
    $power = Add-Type -Name Power -Namespace TimingKirtan -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
    [void]$power::SetThreadExecutionState([uint32]2147483649)  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED
    Add-Log 'kirtan-progress.log' "run started: process $PID, $Threads threads$(if ($Deploy) { ', publishing what passes' })"
    if (-not (Wait-ForPaath)) { Add-Log 'kirtan-progress.log' 'STOP file found while waiting'; return 0 }
    if ($Deploy) {
      $original = Join-Path $Backup 'wordsync-original'
      if (-not (Test-Path $original)) {
        $live = Join-Path $Data 'wordsync'
        New-Item -ItemType Directory -Force "$original.part" | Out-Null
        if (Test-Path $live) { Copy-Item (Join-Path $live '*') "$original.part" -Force }
        Rename-Item "$original.part" 'wordsync-original'
        Add-Log 'kirtan-progress.log' "backed up the existing timing files to $original"
      }
    }
    if ($RetryFailed) { Get-ChildItem $Attempts -File | Remove-Item -Force }
    $queue = @(Get-Queue)
    if ($Max -gt 0) { $queue = @($queue | Select-Object -First $Max) }
    Add-Log 'kirtan-progress.log' "$($queue.Count) kirtan recordings to do"
    $n = 0
    $failedInARow = 0
    foreach ($row in $queue) {
      if (-not (Wait-ForPaath)) { Add-Log 'kirtan-progress.log' "STOP file found: stopping before $($row.id)"; break }
      $blocker = Get-Blocker
      if ($blocker) { Stop-Blocked $blocker; return 4 }
      $n++
      $id = $row.id
      # What was there before separation is kept for comparison.
      $old = Read-Json (Join-Path $StatusDir "$id.json")
      if ($old -and -not $old.separated) {
        $keep = Join-Path $State 'status-without-separation'
        New-Item -ItemType Directory -Force $keep | Out-Null
        Copy-Item (Join-Path $StatusDir "$id.json") $keep -Force
      }
      Remove-Stems $id  # left by a run that was killed
      $attemptFile = Join-Path $Attempts $id
      $tries = 0
      if (Test-Path $attemptFile) { $tries = [int](Get-Content $attemptFile) }
      $done = $false
      while (-not $done -and $tries -lt $MaxTries) {
        $tries++
        Set-Content -Path $attemptFile -Value $tries
        Save-Json $Current @{ id = $id; title = $row.title; attempt = $tries; number = $n; of = $queue.Count; since = (Get-Date).ToString('s') }
        $arguments = @((Join-Path $PSScriptRoot 'track.py'), $id, '--threads', "$Threads", '--separate')
        if ($Deploy) { $arguments += '--deploy' }
        $out = Join-Path $Logs "track\$id.log"
        $quoted = ($arguments | ForEach-Object { '"{0}"' -f $_ }) -join ' '
        $started = Get-Date
        $p = Start-Process -FilePath $Python -ArgumentList $quoted -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
        [void]$p.Handle  # keeps ExitCode readable
        $p.WaitForExit()
        Remove-Stems $id
        $s = Read-Json (Join-Path $StatusDir "$id.json")
        if ($p.ExitCode -eq 0 -and $s -and $s.separated) {
          $done = $true
          Add-Log 'kirtan-progress.log' "$n/$($queue.Count) $id $($s.status) $($s.tier) ($([int]((Get-Date) - $started).TotalSeconds) s)"
          Remove-Item -Force $attemptFile
        } elseif ($p.ExitCode -eq 0 -and $s -and $s.status -eq 'blocked') {
          $done = $true
          Add-Log 'kirtan-progress.log' "$n/$($queue.Count) $id blocked: $($s.reason)"
          Remove-Item -Force $attemptFile
        } else {
          $why = (Get-Content "$out.err" -Tail 3 -ErrorAction SilentlyContinue) -join ' | '
          Add-Log 'kirtan-errors.log' "$id attempt $tries of $MaxTries failed (exit $($p.ExitCode)): $why"
        }
      }
      if ($done) { $failedInARow = 0 }
      else {
        $why = (Get-Content (Join-Path $Logs "track\$id.log.err") -Tail 1 -ErrorAction SilentlyContinue) -join ''
        Save-Json (Join-Path $StatusDir "$id.json") @{ id = $id; status = 'failed'; tier = ''; separated = $true; reason = "failed $MaxTries times: $why"; finished = (Get-Date).ToString('s') }
        Add-Log 'kirtan-progress.log' "$n/$($queue.Count) $id FAILED after $MaxTries attempts"
        Remove-Item -Force $attemptFile -ErrorAction SilentlyContinue
        $failedInARow++
        if ($failedInARow -ge $MaxFailedInARow) { Stop-Blocked "$MaxFailedInARow recordings in a row failed; the last one: $why"; return 4 }
      }
      if ($n % 25 -eq 0) { & $Python (Join-Path $PSScriptRoot 'report.py') | Out-Null }
    }
    & $Python (Join-Path $PSScriptRoot 'report.py') | Out-Null
    Add-Log 'kirtan-progress.log' 'run finished'
    return 0
  } catch {
    Add-Log 'kirtan-errors.log' "run stopped by an error: $_"
    throw
  } finally {
    Remove-Item -Force $Current, $Lock -ErrorAction SilentlyContinue
  }
}

switch ($Action) {
  'run' {
    if (-not (Get-LockOwner $Lock)) { Remove-Item -Force $Stop -ErrorAction SilentlyContinue }
    exit (Start-Run)
  }
  'start' {
    if (Get-LockOwner $Lock) { Write-Host "Already running (process $((Get-LockOwner $Lock).pid))."; exit 3 }
    $blocker = Get-Blocker
    if ($blocker) { Stop-Blocked $blocker; exit 4 }
    Remove-Item -Force $Stop -ErrorAction SilentlyContinue
    # A copy outside the git folder, so switching or removing a branch never changes a run in progress. Not the
    # paath-only run's copy (TIMING_HOME\app): that one is in use and is left as it is.
    $app = Join-Path $Work 'app-kirtan'
    $repo = Split-Path (Split-Path $PSScriptRoot)
    if ((Resolve-Path $repo).Path -ne $app) {
      foreach ($d in 'scripts\timing', 'scripts\kirtan-sync', 'backend', 'src\data\seed') { New-Item -ItemType Directory -Force (Join-Path $app $d) | Out-Null }
      Get-ChildItem $PSScriptRoot -File | Copy-Item -Destination (Join-Path $app 'scripts\timing') -Force
      Copy-Item (Join-Path $repo 'scripts\kirtan-sync\*.cjs') (Join-Path $app 'scripts\kirtan-sync') -Force
      Copy-Item (Join-Path $repo 'backend\kirtanlines.js') (Join-Path $app 'backend') -Force
      Copy-Item (Join-Path $repo 'src\data\seed\sehaj_mehnga.json') (Join-Path $app 'src\data\seed') -Force
    }
    $script = Join-Path $app 'scripts\timing\run-kirtan.ps1'
    $command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`" -Action run -Deploy -Threads $Threads"
    if ($Ids) { $command += ' -Ids ' + ($Ids -join ',') }
    if ($Max -gt 0) { $command += " -Max $Max" }
    if ($RetryFailed) { $command += ' -RetryFailed' }
    # Started by Windows itself (not as a child of this window), so closing the window does not end it.
    $hidden = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }
    $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $command; CurrentDirectory = $app; ProcessStartupInformation = $hidden }
    if ($r.ReturnValue -ne 0) { throw "could not start (code $($r.ReturnValue))" }
    Write-Host "Started, process $($r.ProcessId). Check: -Action status   Stop: -Action stop"
  }
  'stop' {
    Set-Content -Path $Stop -Value (Get-Date).ToString('s')
    $owner = Get-LockOwner $Lock
    if (-not $owner) { Write-Host 'Not running.'; break }
    if ($Now) {
      $c = Read-Json $Current
      & taskkill.exe /PID $owner.pid /T /F | Out-Null  # this run's own process tree, nothing else
      Remove-Item -Force $Lock, $Current -ErrorAction SilentlyContinue
      if ($c -and $c.id) { Remove-Stems $c.id }
      Write-Host 'Stopped at once. The unfinished track runs again next time.'
    } else { Write-Host 'It will stop after the current track (within a minute if it is waiting). Resume with -Action start.' }
  }
  'status' {
    $owner = Get-LockOwner $Lock
    if ($owner) { Write-Host "RUNNING since $($owner.started), process $($owner.pid)" } else { Write-Host 'NOT running' }
    if (Test-Path $Stop) { Write-Host 'STOP file present' }
    $c = Read-Json $Current
    if ($owner -and $c) {
      if ($c.waiting) { Write-Host "Now: $($c.waiting) (since $($c.since))" }
      else { Write-Host "Now: $($c.number) of $($c.of): $($c.id) $($c.title), attempt $($c.attempt), since $($c.since)" }
    }
    & $Python (Join-Path $PSScriptRoot 'report.py') --kirtan
    Get-Content (Join-Path $Logs 'kirtan-progress.log') -Tail 5 -ErrorAction SilentlyContinue
  }
}
