<#
Word timing for every recording: one local process, one track at a time, safe to stop and resume. No Claude per track.

  -Action manifest            inventory only (manifest.csv)
  -Action run                 run in this window ( -Ids a,b  -Max n  -PlainPaathOnly  -Review  -Deploy  -ForceFail id )
  -Action start               copy the scripts to TIMING_HOME\app and run them there, hidden and detached, with -Deploy
  -Action status              is it running, what is it on, counts, time left
  -Action stop [-Now]         stop after the current track (or at once)
  -Action report              results.csv and summary.txt

State is in TIMING_HOME\state: status\<id>.json (the checkpoint, written after every track), run.lock, STOP,
current.json, attempts\<id>. A track that fails is tried 3 times in all (2 retries), then stays "failed"
(-RetryFailed tries those again). Source audio is only ever read.
#>
param(
  [ValidateSet('manifest', 'run', 'start', 'status', 'stop', 'report')][string]$Action = 'status',
  [string[]]$Ids, [int]$Max = 0, [int]$Threads = 4, [switch]$Review, [switch]$Deploy, [switch]$KeepEmissions,
  [string]$ForceFail, [switch]$RetryFailed, [switch]$Now, [switch]$PlainPaathOnly
)
$ErrorActionPreference = 'Stop'
$AppRoot = if ($env:TIMING_APPROOT) { $env:TIMING_APPROOT } else { 'I:\Gurbani App Data' }
$Work = if ($env:TIMING_HOME) { $env:TIMING_HOME } else { Join-Path $AppRoot 'timing' }
$Data = if ($env:TIMING_DATA) { $env:TIMING_DATA } else { Join-Path $AppRoot 'sangat-saathi-work\data\backend' }
$Backup = if ($env:TIMING_BACKUP) { $env:TIMING_BACKUP } else { Join-Path $AppRoot '_backup-timing' }
$State = Join-Path $Work 'state'
$StatusDir = Join-Path $State 'status'
$Attempts = Join-Path $State 'attempts'
$Logs = Join-Path $Work 'logs'
$Lock = Join-Path $State 'run.lock'
$Stop = Join-Path $State 'STOP'
$Current = Join-Path $State 'current.json'
$Python = if ($env:TIMING_PYTHON) { $env:TIMING_PYTHON } else { Join-Path $Work 'venv\Scripts\python.exe' }
$MaxTries = 3
foreach ($d in $State, $StatusDir, $Attempts, $Logs, (Join-Path $Logs 'track'), (Join-Path $Work 'tmp'), (Join-Path $Work 'cache\numba')) {
  New-Item -ItemType Directory -Force $d | Out-Null
}
# Everything the run writes stays on the work drive.
$env:TEMP = $env:TMP = Join-Path $Work 'tmp'
$env:NUMBA_CACHE_DIR = Join-Path $Work 'cache\numba'
$env:HF_HOME = Join-Path $Work 'cache\hf'
$env:HF_HUB_OFFLINE = '1'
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
# The process holding the lock, only if it is still alive and is the same process (not a reused number).
function Get-LockOwner {
  $l = Read-Json $Lock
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
      if (Get-LockOwner) { return $false }
      Remove-Item -Force $Lock -ErrorAction SilentlyContinue  # left by a run that was killed
    }
  }
  return $false
}
function Invoke-Python([string[]]$Arguments) {
  & $Python $Arguments
  if ($LASTEXITCODE -ne 0) { throw "python $($Arguments -join ' ') exited $LASTEXITCODE" }
}

function Get-Queue {
  $manifest = Join-Path $Work 'manifest.csv'
  if (-not (Test-Path $manifest)) { throw 'No manifest.csv: run -Action manifest first' }
  $rows = Import-Csv $manifest -Encoding UTF8 | Sort-Object { [int]$_.order }
  if ($Ids) {
    $want = @($Ids | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    $rows = foreach ($i in $want) { $rows | Where-Object { $_.id -eq $i } }
  }
  foreach ($r in $rows) {
    # Recited paath: the banis, and the Sehaj Paath read by Ang (sehaj.py).
    if ($PlainPaathOnly -and -not (($r.text -like 'BaniDB bani*' -or $r.text -like 'SGGS Ang*') -and $r.category -notlike '*(sung)')) { continue }
    $s = Read-Json (Join-Path $StatusDir "$($r.id).json")
    # Passed in a run that did not publish (a pilot): a publishing run does it again, so it reaches the app.
    $unpublished = $Deploy -and $s -and $s.status -eq 'aligned' -and -not $s.published
    if ($s -and -not $unpublished -and -not ($s.status -eq 'failed' -and $RetryFailed)) { continue }
    if (-not $s -and $r.status -eq 'blocked') { continue }
    $r
  }
}

function Start-Run {
  if (-not (Enter-Lock)) { Write-Host "Already running (process $((Get-LockOwner).pid)). Not starting a second copy."; exit 3 }
  try {
    # Low priority, inherited by python, ffmpeg and node; and keep Windows awake while this process lives.
    (Get-Process -Id $PID).PriorityClass = 'BelowNormal'
    $power = Add-Type -Name Power -Namespace Timing -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
    [void]$power::SetThreadExecutionState([uint32]2147483649)  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED
    if ($Deploy) {
      $original = Join-Path $Backup 'wordsync-original'
      if (-not (Test-Path $original)) {
        $live = Join-Path $Data 'wordsync'
        New-Item -ItemType Directory -Force "$original.part" | Out-Null
        if (Test-Path $live) { Copy-Item (Join-Path $live '*') "$original.part" -Force }
        Rename-Item "$original.part" 'wordsync-original'
        Add-Log 'progress.log' "backed up the existing timing files to $original"
      }
    }
    if ($RetryFailed) { Get-ChildItem $Attempts -File | Remove-Item -Force }
    $queue = @(Get-Queue)
    if ($Max -gt 0) { $queue = @($queue | Select-Object -First $Max) }
    Add-Log 'progress.log' "run started: $($queue.Count) tracks, process $PID, $Threads threads"
    $n = 0
    foreach ($row in $queue) {
      if (Test-Path $Stop) { Add-Log 'progress.log' "STOP file found: stopping before $($row.id)"; break }
      $n++
      $id = $row.id
      $attemptFile = Join-Path $Attempts $id
      $tries = 0
      if (Test-Path $attemptFile) { $tries = [int](Get-Content $attemptFile) }
      $done = $false
      while (-not $done -and $tries -lt $MaxTries) {
        $tries++
        Set-Content -Path $attemptFile -Value $tries
        Save-Json $Current @{ id = $id; title = $row.title; category = $row.category; attempt = $tries; number = $n; of = $queue.Count; since = (Get-Date).ToString('s') }
        $arguments = @((Join-Path $PSScriptRoot 'track.py'), $id, '--threads', "$Threads")
        if ($Review) { $arguments += '--review' }
        if ($Deploy) { $arguments += '--deploy' }
        if ($KeepEmissions) { $arguments += '--keep-emissions' }
        if ($ForceFail -eq $id) { $arguments += '--fail' }
        $out = Join-Path $Logs "track\$id.log"
        $quoted = ($arguments | ForEach-Object { '"{0}"' -f $_ }) -join ' '
        $p = Start-Process -FilePath $Python -ArgumentList $quoted -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
        [void]$p.Handle  # keeps ExitCode readable
        $p.WaitForExit()
        if ($p.ExitCode -eq 0 -and (Test-Path (Join-Path $StatusDir "$id.json"))) {
          $done = $true
          $s = Read-Json (Join-Path $StatusDir "$id.json")
          Add-Log 'progress.log' "$n/$($queue.Count) $id $($s.status) $($s.tier) ($($row.category))"
          Remove-Item -Force $attemptFile
        } else {
          $why = (Get-Content "$out.err" -Tail 3 -ErrorAction SilentlyContinue) -join ' | '
          Add-Log 'errors.log' "$id attempt $tries of $MaxTries failed (exit $($p.ExitCode)): $why"
        }
      }
      if (-not $done) {
        $why = (Get-Content (Join-Path $Logs "track\$id.log.err") -Tail 1 -ErrorAction SilentlyContinue) -join ''
        Save-Json (Join-Path $StatusDir "$id.json") @{ id = $id; status = 'failed'; tier = ''; reason = "failed $MaxTries times: $why"; finished = (Get-Date).ToString('s') }
        Add-Log 'progress.log' "$n/$($queue.Count) $id FAILED after $MaxTries attempts"
        Remove-Item -Force $attemptFile -ErrorAction SilentlyContinue
      }
      if ($n % 50 -eq 0) { Invoke-Python (Join-Path $PSScriptRoot 'report.py') | Out-Null }
    }
    Invoke-Python (Join-Path $PSScriptRoot 'report.py')
    Add-Log 'progress.log' 'run finished'
  } catch {
    Add-Log 'errors.log' "run stopped by an error: $_"
    throw
  } finally {
    Remove-Item -Force $Current, $Lock -ErrorAction SilentlyContinue
  }
}

switch ($Action) {
  'manifest' { Invoke-Python (Join-Path $PSScriptRoot 'manifest.py') }
  'run' { if (-not (Get-LockOwner)) { Remove-Item -Force $Stop -ErrorAction SilentlyContinue }; Start-Run }
  'report' { Invoke-Python (Join-Path $PSScriptRoot 'report.py') }
  'start' {
    if (Get-LockOwner) { Write-Host "Already running (process $((Get-LockOwner).pid))."; exit 3 }
    Remove-Item -Force $Stop -ErrorAction SilentlyContinue
    # A copy outside the git folder, so switching or removing a branch never changes a run in progress.
    $app = Join-Path $Work 'app'
    $repo = Split-Path (Split-Path $PSScriptRoot)
    if ((Resolve-Path $repo).Path -ne $app) {
      foreach ($d in 'scripts\timing', 'scripts\kirtan-sync', 'backend', 'src\data\seed') { New-Item -ItemType Directory -Force (Join-Path $app $d) | Out-Null }
      Copy-Item (Join-Path $PSScriptRoot '*') (Join-Path $app 'scripts\timing') -Force
      Copy-Item (Join-Path $repo 'scripts\kirtan-sync\*.cjs') (Join-Path $app 'scripts\kirtan-sync') -Force
      Copy-Item (Join-Path $repo 'backend\kirtanlines.js') (Join-Path $app 'backend') -Force
      Copy-Item (Join-Path $repo 'src\data\seed\sehaj_mehnga.json') (Join-Path $app 'src\data\seed') -Force
    }
    $script = Join-Path $app 'scripts\timing\run-timing.ps1'
    $command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`" -Action run -Deploy -Threads $Threads"
    if ($Ids) { $command += ' -Ids ' + ($Ids -join ',') }
    if ($Max -gt 0) { $command += " -Max $Max" }
    if ($PlainPaathOnly) { $command += ' -PlainPaathOnly' }
    # Started by Windows itself (not as a child of this window), so closing the window does not end it.
    $hidden = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }
    $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $command; CurrentDirectory = $app; ProcessStartupInformation = $hidden }
    if ($r.ReturnValue -ne 0) { throw "could not start (code $($r.ReturnValue))" }
    Write-Host "Started, process $($r.ProcessId). Check: -Action status   Stop: -Action stop"
  }
  'stop' {
    Set-Content -Path $Stop -Value (Get-Date).ToString('s')
    $owner = Get-LockOwner
    if (-not $owner) { Write-Host 'Not running.'; break }
    if ($Now) { & taskkill.exe /PID $owner.pid /T /F | Out-Null; Remove-Item -Force $Lock, $Current -ErrorAction SilentlyContinue; Write-Host 'Stopped at once. The unfinished track runs again next time.' }
    else { Write-Host 'It will stop after the current track. Resume with -Action start.' }
  }
  'status' {
    $owner = Get-LockOwner
    if ($owner) { Write-Host "RUNNING since $($owner.started), process $($owner.pid)" } else { Write-Host 'NOT running' }
    if (Test-Path $Stop) { Write-Host 'STOP file present' }
    $c = Read-Json $Current
    if ($owner -and $c) { Write-Host "Now: $($c.number) of $($c.of): $($c.id) $($c.title) [$($c.category)], attempt $($c.attempt), since $($c.since)" }
    Invoke-Python (Join-Path $PSScriptRoot 'report.py')
    Get-Content (Join-Path $Logs 'progress.log') -Tail 5 -ErrorAction SilentlyContinue
  }
}
