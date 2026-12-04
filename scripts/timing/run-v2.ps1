<#
The rerun after the chunking fix (docs/TIMING-V2.md): every recited recording (Nitnem, Guru Granth Sahib and Dasam
Granth banis, the Sehaj Paath by Ang) that did not pass, again, one at a time, with the same checks and tolerances.
Recordings that passed before are left alone. Kirtan and sung banis are not in it: no kirtan method passed.
It waits for the paath run (run-timing.ps1) to finish before it does anything.

  -Action start               copy the scripts to TIMING_HOME\app-v2 and run them there, hidden and detached, with -Deploy
  -Action status              is it running or waiting, what is it on, how many are done
  -Action stop [-Now]         stop after the current track (or at once). Never touches another run.
  -Action run                 run in this window ( -Ids a,b  -Max n  -Deploy  -RetryFailed )

A checkpoint made by this version holds "context_s"; starting again goes on after those. The result it replaces is kept
in state\status-before-v2. Own lock (state\v2.lock), STOP file (state\STOP-v2), logs (logs\v2-*.log). A track is tried
3 times, then "failed"; 5 in a row stop the run and say why in STATUS.md. Only "aligned" is published (-Deploy).
Source audio is only ever read.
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
$Python = if ($env:TIMING_PYTHON) { $env:TIMING_PYTHON } else { Join-Path $Work 'venv\Scripts\python.exe' }
$WaitSeconds = if ($env:TIMING_WAIT_SECONDS) { [int]$env:TIMING_WAIT_SECONDS } else { 60 }
$State = Join-Path $Work 'state'
$StatusDir = Join-Path $State 'status'
$Before = Join-Path $State 'status-before-v2'
$Attempts = Join-Path $State 'attempts-v2'
$Logs = Join-Path $Work 'logs'
$Lock = Join-Path $State 'v2.lock'
$Stop = Join-Path $State 'STOP-v2'
$Current = Join-Path $State 'v2-current.json'
$PaathLock = Join-Path $State 'run.lock'
$Context = 5  # seconds of audio around each piece (engine.py); written by track.py into every checkpoint
$MaxTries = 3
$MaxFailedInARow = 5
foreach ($d in $State, $StatusDir, $Before, $Attempts, $Logs, (Join-Path $Logs 'track'), (Join-Path $Work 'tmp-v2'), (Join-Path $Work 'cache\numba-v2')) {
  New-Item -ItemType Directory -Force $d | Out-Null
}
$env:TEMP = $env:TMP = Join-Path $Work 'tmp-v2'
$env:NUMBA_CACHE_DIR = Join-Path $Work 'cache\numba-v2'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:PYTHONIOENCODING = 'utf-8'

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
# Recited text only: a bani (not a sung one) or the Sehaj Paath by Ang.
function Get-Recited {
  Get-Manifest | Where-Object { ($_.text -like 'BaniDB bani*' -or $_.text -like 'SGGS Ang*') -and $_.category -notlike '*(sung)' }
}

# Why this run must not work now, or nothing: a paath run holds its lock, or stopped before it did all its recordings.
function Get-PaathWait {
  $owner = Get-LockOwner $PaathLock
  if ($owner) { return "waiting for the paath run (process $($owner.pid)) to finish" }
  $left = @(Get-Recited | Where-Object { $_.status -ne 'blocked' -and -not (Test-Path (Join-Path $StatusDir "$($_.id).json")) }).Count
  if ($left) { return "waiting: the paath run is not running and $left recited recordings are not done (start it: run-timing.ps1 -Action start -PlainPaathOnly)" }
  return $null
}
# $false: asked to stop while waiting.
function Wait-ForPaath {
  $said = ''
  while ($true) {
    if (Test-Path $Stop) { return $false }
    $why = Get-PaathWait
    if (-not $why) { return $true }
    if ($why -ne $said) {
      Add-Log 'v2-progress.log' $why
      Save-Json $Current @{ waiting = $why; since = (Get-Date).ToString('s') }
      $said = $why
    }
    Start-Sleep -Seconds $WaitSeconds
  }
}

function Get-Queue {
  $rows = Get-Recited | Sort-Object { [int]$_.order }
  if ($Ids) {
    $want = @($Ids | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    $rows = foreach ($i in $want) { $rows | Where-Object { $_.id -eq $i } }
  }
  foreach ($r in $rows) {
    $s = Read-Json (Join-Path $StatusDir "$($r.id).json")
    if (-not $s) { if ($r.status -ne 'blocked') { $r }; continue }
    if ($s.status -in 'aligned', 'blocked') {
      if ($Deploy -and $s.status -eq 'aligned' -and $s.context_s -eq $Context -and -not $s.published) { $r }
      continue
    }
    if ($s.context_s -ne $Context -or ($RetryFailed -and $s.status -eq 'failed')) { $r }
  }
}

function Stop-Blocked([string]$Why) {
  Add-Log 'v2-errors.log' "run stopped: $Why"
  $text = "`r`n## Timing v2 run stopped ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))`r`n`r`n$Why`r`n`r`nDetails: ``$Logs\v2-errors.log``. After fixing it: ``run-v2.ps1 -Action start`` (add ``-RetryFailed`` to try failed tracks again)."
  Add-Content -Path (Join-Path $AppRoot 'STATUS.md') -Value $text -Encoding utf8
}

function Start-Run {
  if (-not (Enter-Lock)) { Write-Host "Already running (process $((Get-LockOwner $Lock).pid)). Not starting a second copy."; return 3 }
  try {
    # Low priority, inherited by python, ffmpeg and node; and keep Windows awake while this process lives.
    (Get-Process -Id $PID).PriorityClass = 'BelowNormal'
    $power = Add-Type -Name Power -Namespace TimingV2 -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
    [void]$power::SetThreadExecutionState([uint32]2147483649)  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED
    Add-Log 'v2-progress.log' "run started: process $PID, $Threads threads$(if ($Deploy) { ', publishing what passes' })"
    if (-not (Wait-ForPaath)) { Add-Log 'v2-progress.log' 'STOP file found while waiting'; return 0 }
    if ($Deploy) {
      $original = Join-Path $Backup 'wordsync-original'
      if (-not (Test-Path $original)) {
        $live = Join-Path $Data 'wordsync'
        New-Item -ItemType Directory -Force "$original.part" | Out-Null
        if (Test-Path $live) { Copy-Item (Join-Path $live '*') "$original.part" -Force }
        Rename-Item "$original.part" 'wordsync-original'
        Add-Log 'v2-progress.log' "backed up the existing timing files to $original"
      }
    }
    if ($RetryFailed) { Get-ChildItem $Attempts -File | Remove-Item -Force }
    $queue = @(Get-Queue)
    if ($Max -gt 0) { $queue = @($queue | Select-Object -First $Max) }
    Add-Log 'v2-progress.log' "$($queue.Count) recited recordings to do"
    $n = 0
    $failedInARow = 0
    foreach ($row in $queue) {
      if (-not (Wait-ForPaath)) { Add-Log 'v2-progress.log' "STOP file found: stopping before $($row.id)"; break }
      $n++
      $id = $row.id
      # The result about to be replaced is kept (the first one only).
      $old = Join-Path $StatusDir "$id.json"
      if ((Test-Path $old) -and -not (Test-Path (Join-Path $Before "$id.json"))) { Copy-Item $old $Before }
      $attemptFile = Join-Path $Attempts $id
      $tries = 0
      if (Test-Path $attemptFile) { $tries = [int](Get-Content $attemptFile) }
      $done = $false
      while (-not $done -and $tries -lt $MaxTries) {
        $tries++
        Set-Content -Path $attemptFile -Value $tries
        Save-Json $Current @{ id = $id; title = $row.title; attempt = $tries; number = $n; of = $queue.Count; since = (Get-Date).ToString('s') }
        $arguments = @((Join-Path $PSScriptRoot 'track.py'), $id, '--threads', "$Threads")
        if ($Deploy) { $arguments += '--deploy' }
        $out = Join-Path $Logs "track\$id.log"
        $quoted = ($arguments | ForEach-Object { '"{0}"' -f $_ }) -join ' '
        $started = Get-Date
        $p = Start-Process -FilePath $Python -ArgumentList $quoted -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
        [void]$p.Handle  # keeps ExitCode readable
        $p.WaitForExit()
        $s = Read-Json (Join-Path $StatusDir "$id.json")
        if ($p.ExitCode -eq 0 -and $s -and $s.context_s -eq $Context) {
          $done = $true
          Add-Log 'v2-progress.log' "$n/$($queue.Count) $id $($s.status) $($s.tier) ($([int]((Get-Date) - $started).TotalSeconds) s)"
          Remove-Item -Force $attemptFile
        } elseif ($p.ExitCode -eq 0 -and $s -and $s.status -eq 'blocked') {
          $done = $true
          Add-Log 'v2-progress.log' "$n/$($queue.Count) $id blocked: $($s.reason)"
          Remove-Item -Force $attemptFile
        } else {
          $why = (Get-Content "$out.err" -Tail 3 -ErrorAction SilentlyContinue) -join ' | '
          Add-Log 'v2-errors.log' "$id attempt $tries of $MaxTries failed (exit $($p.ExitCode)): $why"
        }
      }
      if ($done) { $failedInARow = 0 }
      else {
        $why = (Get-Content (Join-Path $Logs "track\$id.log.err") -Tail 1 -ErrorAction SilentlyContinue) -join ''
        Save-Json (Join-Path $StatusDir "$id.json") @{ id = $id; status = 'failed'; tier = ''; context_s = $Context; reason = "failed $MaxTries times: $why"; finished = (Get-Date).ToString('s') }
        Add-Log 'v2-progress.log' "$n/$($queue.Count) $id FAILED after $MaxTries attempts"
        Remove-Item -Force $attemptFile -ErrorAction SilentlyContinue
        $failedInARow++
        if ($failedInARow -ge $MaxFailedInARow) { Stop-Blocked "$MaxFailedInARow recordings in a row failed; the last one: $why"; return 4 }
      }
      if ($n % 25 -eq 0) { & $Python (Join-Path $PSScriptRoot 'report.py') | Out-Null }
    }
    & $Python (Join-Path $PSScriptRoot 'report.py') | Out-Null
    Add-Log 'v2-progress.log' 'run finished'
    return 0
  } catch {
    Add-Log 'v2-errors.log' "run stopped by an error: $_"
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
    Remove-Item -Force $Stop -ErrorAction SilentlyContinue
    # Its own copy outside the git folder: another run's copy (app, app-kirtan) is never touched.
    $app = Join-Path $Work 'app-v2'
    $repo = Split-Path (Split-Path $PSScriptRoot)
    if ((Resolve-Path $repo).Path -ne $app) {
      foreach ($d in 'scripts\timing', 'scripts\kirtan-sync', 'backend', 'src\data\seed') { New-Item -ItemType Directory -Force (Join-Path $app $d) | Out-Null }
      Get-ChildItem $PSScriptRoot -File | Copy-Item -Destination (Join-Path $app 'scripts\timing') -Force
      Copy-Item (Join-Path $repo 'scripts\kirtan-sync\*.cjs') (Join-Path $app 'scripts\kirtan-sync') -Force
      Copy-Item (Join-Path $repo 'backend\kirtanlines.js') (Join-Path $app 'backend') -Force
      # The list that names the Sehaj Paath files: the one the paath run already uses, when there is one.
      $seed = Join-Path $Work 'app\src\data\seed\sehaj_mehnga.json'
      if (-not (Test-Path $seed)) { $seed = Join-Path $repo 'src\data\seed\sehaj_mehnga.json' }
      Copy-Item $seed (Join-Path $app 'src\data\seed') -Force
    }
    $script = Join-Path $app 'scripts\timing\run-v2.ps1'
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
      & taskkill.exe /PID $owner.pid /T /F | Out-Null  # this run's own process tree, nothing else
      Remove-Item -Force $Lock, $Current -ErrorAction SilentlyContinue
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
    $done = @(Get-Recited | ForEach-Object { Read-Json (Join-Path $StatusDir "$($_.id).json") } | Where-Object { $_ -and $_.context_s -eq $Context })
    Write-Host "$($done.Count) done by this version, $(@(Get-Queue).Count) to do"
    $done | Group-Object { if ($_.status -eq 'aligned') { $_.tier } else { $_.status } } | ForEach-Object { Write-Host "  $($_.Name): $($_.Count)" }
    Get-Content (Join-Path $Logs 'v2-progress.log') -Tail 5 -ErrorAction SilentlyContinue
  }
}
