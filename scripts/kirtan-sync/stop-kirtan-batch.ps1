# usage: powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\stop-kirtan-batch.ps1 [-Now]
# Default: the kirtan batch stops after the track it is on (writes kirtan\STOP). Nothing is lost.
# -Now: ends it at once; that track starts again from its last finished step on resume (start-kirtan-batch.ps1).
param([switch]$Now)
$dir = 'C:\SGGS_Work\wordsync\kirtan'
$lock = "$dir\batch.lock"
if (-not (Test-Path $lock)) { Write-Host 'The kirtan batch is not running.'; exit 0 }
$runPid = (Get-Content $lock -Raw | ConvertFrom-Json).pid
if (-not (Get-Process -Id $runPid -ErrorAction SilentlyContinue)) { Write-Host 'The kirtan batch is not running (old lock file).'; exit 0 }
if ($Now) {
  & taskkill.exe /PID $runPid /T /F | Out-Null
  Write-Host "Stopped the kirtan batch now (pid $runPid). Resume with start-kirtan-batch.ps1."
} else {
  Set-Content -Path "$dir\STOP" -Value (Get-Date).ToString('s') -Encoding ascii
  Write-Host "The kirtan batch will stop after the current track (pid $runPid). Use -Now to stop at once."
}
