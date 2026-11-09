# usage: powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\deploy-kirtan.ps1 [-DataDir <backend data folder>] [-DryRun]
# Copies kirtan line timings graded A or B and marked deployable yes to DATA_DIR\wordsync\<id>.json, where the
# backend serves them to the Library player. Never changes or overwrites an existing paath timing file. -DryRun lists
# what would be copied. Log: kirtan\deploy.log.
param([string]$DataDir = 'C:\Users\Welcome\sangat-saathi-work\data\backend', [switch]$DryRun)
$dir = 'C:\SGGS_Work\wordsync'
$a = @("$dir\deploy-kirtan.cjs", '--data-dir', $DataDir)
if ($DryRun) { $a += '--dry-run' }
& node @a
exit $LASTEXITCODE
