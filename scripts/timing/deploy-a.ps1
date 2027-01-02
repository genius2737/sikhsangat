<#
Puts the finished grade A kirtans into the app, after the owner has listened. For a block of its own, never part of an update:
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "L:\Gurbani App Data\overnight\everything-inderjeet\scripts\timing\deploy-a.ps1" -Answers "CODE K1 ..."
-Answers: the last line of the text he sent from the listening page. It is kept, so the same line without -Answers adds what
was finished since. -Look: only say what would happen. -Undo: take the last change back. Rules: the top of deploy-a.cjs.
#>
param([string]$Answers = '', [switch]$Look, [switch]$Undo, [string]$Root = 'L:\Gurbani App Data')
$ErrorActionPreference = 'Stop'
$node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) { Write-Host 'STOPPED: node was not found. Send me this screen.' -ForegroundColor Red; exit 1 }
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$go = @((Join-Path $PSScriptRoot 'deploy-a.cjs'), '--home', (Join-Path $Root 'timing-kirtan-remaining'), '--data', (Join-Path $Root 'overnight\live-data'), '--backups', (Join-Path $Root 'backups'))
if ($Answers) { $go += '--answers'; $go += ($Answers -replace '"', '' -replace '\s+', ' ') }
if ($Look) { $go += '--dry-run' }
if ($Undo) { $go += '--undo' }
& $node.Source @go
if ($LASTEXITCODE -ne 0) { Write-Host 'Nothing more was done. Send me this screen.' -ForegroundColor Red; exit 1 }
if (-not $Look) { Write-Host 'DONE. The app shows it within a minute, no update is needed.' -ForegroundColor Green }
exit 0
