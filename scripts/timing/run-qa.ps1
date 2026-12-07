<#
Check tracks again into a separate TIMING_HOME, for comparing settings. Publishes nothing (track.py without --deploy).
One track at a time at below-normal priority; resumes (a track with a status file is skipped); stops after the current
track when <Home>\STOP exists. The models' letter scores are kept, so later decodings need no model run.

  -Dir    a work folder (its own state, work, out, review, logs, cache). models and text are linked to the real ones.
  -List   a file with one track id a line
  -Context       TIMING_CONTEXT_S for this folder (never mix settings in one folder)
  -OpeningMatch  find the opening line of a shared first Ang from the first 30 s (TIMING_OPENING_MATCH)
  -ReadHeadings  listen for the headings as they are read (TIMING_READ_HEADINGS)
Start it hidden through Win32_Process (as run-timing.ps1 -Action start does) to keep it running after the window closes.
#>
param([Parameter(Mandatory)][string]$Dir, [Parameter(Mandatory)][string]$List, [int]$Context = 1, [int]$Threads = 3,
  [switch]$OpeningMatch, [switch]$ReadHeadings, [string]$Shared = 'I:\Gurbani App Data\timing', [string]$Python)
$ErrorActionPreference = 'Stop'
(Get-Process -Id $PID).PriorityClass = 'BelowNormal'
$power = Add-Type -Name Power -Namespace TimingQa -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
[void]$power::SetThreadExecutionState([uint32]2147483649)  # stay awake while this runs
foreach ($d in 'state\status', 'logs', 'tmp', 'cache\numba') { New-Item -ItemType Directory -Force (Join-Path $Dir $d) | Out-Null }
foreach ($d in 'models', 'text') {
  $link = Join-Path $Dir $d
  if (-not (Test-Path $link)) { New-Item -ItemType Junction -Path $link -Target (Join-Path $Shared $d) | Out-Null }
}
$env:TIMING_HOME = $Dir
$env:TIMING_CONTEXT_S = "$Context"
$env:TIMING_OPENING_MATCH = if ($OpeningMatch) { '1' } else { '0' }
$env:TIMING_READ_HEADINGS = if ($ReadHeadings) { '1' } else { '0' }
$env:TEMP = $env:TMP = Join-Path $Dir 'tmp'
$env:NUMBA_CACHE_DIR = Join-Path $Dir 'cache\numba'
$env:HF_HUB_OFFLINE = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:PYTHONIOENCODING = 'utf-8'
if (-not $Python) { $Python = Join-Path $Shared 'venv\Scripts\python.exe' }
$log = Join-Path $Dir 'logs\progress.log'
function Add-Log([string]$Text) { Add-Content -Path $log -Value ('{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Text) -Encoding utf8 }
$ids = @(Get-Content $List | ForEach-Object { $_.Trim() } | Where-Object { $_ })
Add-Log "run started: $($ids.Count) tracks, context $Context s, opening match $($OpeningMatch.IsPresent), read headings $($ReadHeadings.IsPresent), $Threads threads, process $PID"
$n = 0
foreach ($id in $ids) {
  $n++
  if (Test-Path (Join-Path $Dir 'STOP')) { Add-Log "STOP file found: stopping before $id"; break }
  if (Test-Path (Join-Path $Dir "state\status\$id.json")) { continue }
  $out = Join-Path $Dir "logs\$id.log"
  $arguments = '"{0}" {1} --threads {2} --keep-emissions --review' -f (Join-Path $PSScriptRoot 'track.py'), $id, $Threads
  $p = Start-Process -FilePath $Python -ArgumentList $arguments -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
  [void]$p.Handle
  $p.PriorityClass = 'BelowNormal'
  $p.WaitForExit()
  if ($p.ExitCode -eq 0) { Add-Log "$n/$($ids.Count) $(Get-Content $out -Tail 1 -Encoding UTF8)" }
  else { Add-Log "$n/$($ids.Count) $id failed (exit $($p.ExitCode)): $((Get-Content "$out.err" -Tail 2) -join ' | ')" }
}
Add-Log 'run finished'
