# usage: powershell -ExecutionPolicy Bypass -File scripts\daily-hukamnama.ps1 [-Date YYYY-MM-DD] [-Force]
#          [-DataDir <backend data folder>] [-Work <folder>] [-Tools <wordsync folder>] [-Assets <model folder>] [-Api <server URL>]
#        powershell -ExecutionPolicy Bypass -File scripts\daily-hukamnama.ps1 -Register     (Task Scheduler: every day at 06:15)
#        powershell -ExecutionPolicy Bypass -File scripts\daily-hukamnama.ps1 -Unregister
#
# NOT USED NOW. Since 2 January 2027 hukam.py does this on the PC, every 15 minutes, as the Windows task 'Sangat Saathi
# Hukamnama timing' (notes repo, handover/hukamnama-timing; L:\Gurbani App Data\timing-hukamnama). Both use
# scripts\daily-hukamnama\hukamnama-sync.cjs. This script is kept for a day by hand; -Register refuses beside that task.
#
# Karaoke for the daily Hukamnama, on the owner's PC only (docs/DAILY-HUKAMNAMA.md). For the date (default: today in
# India) it downloads the Hukamnama Audio from its SGPC link into L:\Gurbani App Data\hukamnama, aligns the BaniDB lines
# with the wordsync tools in L:\Gurbani App Data\SGGS_Work\wordsync (emis.cjs and the kirtan line aligner), writes ONLY the line timings file
# <DataDir>\hukamnama\timings\<date>.json (the kirtan timings format), deletes the audio and logs to
# L:\Gurbani App Data\hukamnama\daily-hukamnama.log. A date that already has timings is skipped, so the repeats are cheap.
# The audio is never uploaded or kept. The app lights the lines only when the file is graded A or B.
param(
  [string]$Date = '',
  [string]$DataDir = 'L:\Gurbani App Data\overnight\live-data',
  [string]$Work = 'L:\Gurbani App Data\hukamnama',
  [string]$Tools = 'L:\Gurbani App Data\SGGS_Work\wordsync',
  [string]$Assets = 'L:\Gurbani App Data\SGGS_Shared',
  [string]$Api = '',
  [switch]$Force,
  [switch]$Register,
  [switch]$Unregister
)
$TaskName = 'Sangat Saathi daily Hukamnama karaoke'
$NewTask = 'Sangat Saathi Hukamnama timing'

if ($Unregister) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
  Write-Host "Removed the scheduled task '$TaskName' (if it was there)."
  exit 0
}

if ($Register) {
  if (Get-ScheduledTask -TaskName $NewTask -ErrorAction SilentlyContinue) {
    Write-Host "Nothing to register: the task '$NewTask' already times the Hukamnama on this PC."
    exit 0
  }
  # Every day at 06:15 (this PC's clock: set it to 06:15 IST if the PC is not on India time), repeated every
  # 30 minutes until 08:15, so a late SGPC page (the server tries at 05:30, 06:00, 06:30, 07:00 and 08:00) is still caught.
  # Runs as you, only while you are signed in (no password is stored); it starts later if the PC was off at 06:15.
  $self = $PSCommandPath
  $taskArgs = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$self`" -DataDir `"$DataDir`" -Work `"$Work`" -Tools `"$Tools`""
  if ($Assets) { $taskArgs += " -Assets `"$Assets`"" }
  if ($Api) { $taskArgs += " -Api `"$Api`"" }
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $taskArgs -WorkingDirectory (Split-Path $self)
  $trigger = New-ScheduledTaskTrigger -Daily -At '06:15'
  $repeat = New-ScheduledTaskTrigger -Once -At '06:15' -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration (New-TimeSpan -Hours 2)
  $trigger.Repetition = $repeat.Repetition
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1) -MultipleInstances IgnoreNew
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description 'Line timings for the daily Hukamnama (Sangat Saathi). See docs/DAILY-HUKAMNAMA.md.' -Force | Out-Null
  Write-Host "Registered '$TaskName': every day at 06:15, repeated every 30 minutes until 08:15."
  Write-Host "Check it in Task Scheduler (taskschd.msc) > Task Scheduler Library. Log: $Work\daily-hukamnama.log"
  exit 0
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { Write-Host 'node was not found on PATH. Install Node.js 18 or later.'; exit 1 }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host 'ffmpeg was not found on PATH (emis.cjs needs it).'; exit 1 }
if (-not (Test-Path "$Tools\emis.cjs")) { Write-Host "The wordsync tools are not in $Tools (emis.cjs is missing). Pass -Tools <folder>."; exit 1 }
if (-not (Test-Path "$Assets\model_int8.onnx")) { Write-Host "The model is not in $Assets (model_int8.onnx and dist\). Pass -Assets <folder>."; exit 1 }
New-Item -ItemType Directory -Force $Work | Out-Null

$script = Join-Path $PSScriptRoot 'daily-hukamnama\hukamnama-sync.cjs'
$a = @($script, '--data-dir', $DataDir, '--work', $Work, '--tools', $Tools, '--assets', $Assets)
if ($Date) { $a += @('--date', $Date) }
if ($Api) { $a += @('--api', $Api) }
if ($Force) { $a += '--force' }
# daily-hukamnama.log is the real log; this file only catches what node prints outside it (a crash), as UTF-8.
& node @a 2>&1 | Out-File -FilePath "$Work\daily-hukamnama-console.log" -Append -Encoding utf8
exit $LASTEXITCODE
