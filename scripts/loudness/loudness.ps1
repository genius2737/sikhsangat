<#
Sangat Saathi: the even-volume measuring run (owner request B, 29 Nov 2026). Windows PowerShell 5.1.

It measures every approved Library recording's loudness with ffmpeg (EBU R128: integrated LUFS and true peak),
streaming each one from its own link and keeping no copy, one at a time at below-normal priority. It uses the
project's workflow runner (scripts\workflow\workflow.ps1): resumable, bounded retries, stop, log and report.

  Test batch (first N tracks):     powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1 -Limit 20
  Whole Library, in this window:   powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1
  Whole Library, hidden:           ...loudness.ps1 -Background
  Progress:                        ...loudness.ps1 -Action Status
  Stop after the current track:    ...loudness.ps1 -Action Stop
  Numbers into the app:            ...loudness.ps1 -Action Collect   (writes DATA_DIR\loudness.json and report)

All files of the run stay on G: (-StateDir). Only the numbers go to DATA_DIR\loudness.json, and only with Collect.
#>
param(
  [ValidateSet('Run', 'Status', 'Stop', 'Report', 'Collect')] [string] $Action = 'Run',
  [string] $StateDir = 'G:\Gurbani App Data\loudness-run',
  [string] $DataDir = 'C:\Users\Welcome\sangat-saathi-work\data\backend',
  [int] $Limit = 0,
  [int] $MaxRetries = 2,
  [switch] $Background
)

$ErrorActionPreference = 'Stop'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$Results = Join-Path $StateDir 'results'
$Plan = Join-Path $StateDir 'plan.json'
$Runner = Join-Path $Repo 'scripts\workflow\workflow.ps1'
New-Item -ItemType Directory -Force -Path $Results | Out-Null

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host 'ffmpeg was not found on PATH.'; exit 2 }

if ($Action -eq 'Collect') {
  Push-Location $Repo
  try {
    & node scripts\loudness\collect.cjs --data "$DataDir" --results "$Results" --report (Join-Path $StateDir 'loudness-report.md') --state (Join-Path $StateDir 'state.json') --write
    exit $LASTEXITCODE
  } finally { Pop-Location }
}

if ($Action -eq 'Run') {
  Push-Location $Repo
  try {
    $mArgs = @('scripts\loudness\manifest.cjs', '--data', $DataDir, '--results', $Results, '--out', $Plan)
    if ($Limit -gt 0) { $mArgs += '--limit', "$Limit" }
    & node @mArgs
    if ($LASTEXITCODE -ne 0) { exit 2 }
  } finally { Pop-Location }
}

$wArgs = @{ Action = $Action; StateDir = $StateDir; MaxRetries = $MaxRetries }
if ($Action -eq 'Run') { $wArgs.Manifest = $Plan }
if ($Background) { $wArgs.Background = $true }
& $Runner @wArgs
exit $LASTEXITCODE
