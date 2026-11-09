# usage: powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\start-kirtan-batch.ps1 [-Max N] [-Threads N] [-Sample] [-Only id,id] [-KeepAll]
# Starts (or resumes) run-kirtan-batch.cjs as a detached hidden process that keeps running after this window is
# closed. Finished tracks are skipped. If a copy is already running, the new one sees kirtan\batch.lock and exits.
# -Sample runs only the ids in kirtan\sample.json. Progress: kirtan-status.ps1. Stop: stop-kirtan-batch.ps1.
param([int]$Max = 0, [int]$Threads = 2, [switch]$Sample, [string]$Only = '', [switch]$KeepAll, [switch]$Inner, [string]$ToolPath = '', [string]$Assets = '')
$dir = 'C:\SGGS_Work\wordsync'
if (-not $Assets) { $Assets = if (Test-Path 'C:\SGGS_Shared\model_int8.onnx') { 'C:\SGGS_Shared' } else { 'D:\Claude\SGGS_Shared' } }

if ($Inner) {
  # The detached process gets the stored user environment: add the folders of node and ffmpeg found by the starter.
  if ($ToolPath) { $env:PATH = "$ToolPath;$env:PATH" }
  $env:SGGS_ASSETS = $Assets
  $env:THREADS = "$Threads"
  $a = @("$dir\run-kirtan-batch.cjs", '--threads', "$Threads")
  if ($Max -gt 0) { $a += @('--max', "$Max") }
  if ($Sample) { $a += '--sample' }
  if ($Only) { $a += @('--only', $Only) }
  if ($KeepAll) { $a += '--keep-all' }
  Set-Location $dir
  # batch.log is the real log; this only catches what node prints outside it (a crash), as UTF-8.
  & node @a 2>&1 | Out-File -FilePath "$dir\kirtan\batch-console.log" -Append -Encoding utf8
  exit $LASTEXITCODE
}

if (-not (Test-Path "$Assets\model_int8.onnx")) { Write-Host "The model is not in $Assets (model_int8.onnx and dist\). Pass -Assets <folder>."; exit 1 }
New-Item -ItemType Directory -Force "$dir\kirtan" | Out-Null
Remove-Item "$dir\kirtan\STOP" -ErrorAction SilentlyContinue
$tools = @((Split-Path (Get-Command node).Source), (Split-Path (Get-Command ffmpeg).Source)) -join ';'
$cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$dir\start-kirtan-batch.ps1`" -Inner -Threads $Threads -Max $Max -ToolPath `"$tools`" -Assets `"$Assets`""
if ($Sample) { $cmd += ' -Sample' }
if ($Only) { $cmd += " -Only $Only" }
if ($KeepAll) { $cmd += ' -KeepAll' }
# Win32_Process.Create starts the process outside this window's process tree and job, hidden (ShowWindow 0).
$si = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }
$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd; CurrentDirectory = $dir; ProcessStartupInformation = $si }
if ($r.ReturnValue -ne 0) { Write-Host "Could not start the kirtan batch (Win32_Process.Create returned $($r.ReturnValue))"; exit 1 }
Write-Host "Kirtan batch started (launcher pid $($r.ProcessId)). Progress: powershell -ExecutionPolicy Bypass -File $dir\kirtan-status.ps1"
