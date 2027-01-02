<#
Kirtan timing: puts the second round in place and opens the listening page. For the owner's block, after the new code is
merged into L:\Gurbani App Data\overnight\everything-inderjeet:
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "L:\Gurbani App Data\overnight\everything-inderjeet\scripts\timing\round2.ps1"

Safe to run again, and while the timing runs: it stops nothing and starts no second timing. The running process keeps the
program it began with; the new keep_going.py is read at the next start. When round 1 ends, that process takes only its own
Windows task away; the second task made here then starts round 2. Two starts at once are not possible (keep_going.py only_one).
Nothing goes into the app. Windows PowerShell 5.1, only L: is written. -NoOpen: do not open the page. -NewPage: ten others.
#>
param([string]$Root = 'L:\Gurbani App Data', [switch]$NoOpen, [switch]$NewPage)
$ErrorActionPreference = 'Stop'
$h = Join-Path $Root 'timing-kirtan-remaining'; $py = Join-Path $Root 'timing\venv\Scripts'
$second = 'Sangat Saathi kirtan timing 2'
function Say-Stop($why) { Write-Host ('STOPPED: ' + $why + ' Send me this screen.') -ForegroundColor Red; exit 1 }
try {
  foreach ($p in "$PSScriptRoot\keep_going.py", "$PSScriptRoot\listening_test.py", "$PSScriptRoot\listen.html", "$h\keep_going.py", "$h\keep_going.json", "$h\app\scripts\timing\kirtan_remaining.py", "$py\python.exe", "$py\pythonw.exe") {
    if (-not (Test-Path -LiteralPath $p)) { Say-Stop "not found: $p" }
  }
  $env:TEMP = $env:TMP = Join-Path $h '_work\tmp'; $env:PYTHONDONTWRITEBYTECODE = '1'; $env:PYTHONIOENCODING = 'utf-8'
  New-Item -ItemType Directory -Force $env:TEMP | Out-Null

  # 1. The two parts that take the voice out. They came with the first round; a missing one is put there, a present one is left alone.
  foreach ($f in 'stems.py', 'separate.py') {
    $to = Join-Path $h "app\scripts\timing\$f"
    if (-not (Test-Path -LiteralPath $to)) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $f) -Destination $to }
  }

  # 2. The new program: written beside the old one, then put in its place in one step, so no start can read half a file.
  $now = Join-Path $h 'keep_going.py'; $new = Join-Path $PSScriptRoot 'keep_going.py'
  if ((Get-FileHash -LiteralPath $now).Hash -ne (Get-FileHash -LiteralPath $new).Hash) {
    $half = Join-Path $h 'keep_going.py.new'; $old = Join-Path $h ('keep_going-before-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.py')
    Copy-Item -LiteralPath $new -Destination $half -Force
    & "$py\python.exe" -c "import sys; compile(open(sys.argv[1], encoding='utf-8').read(), 'keep_going.py', 'exec')" $half
    if ($LASTEXITCODE -ne 0) { Say-Stop 'the new program is not in order. Nothing was changed.' }
    for ($i = 1; ; $i++) {
      try { [IO.File]::Replace($half, $now, $old); break } catch { if ($i -ge 10) { throw }; Start-Sleep -Seconds 2 }
    }
    Write-Host 'The second round is in place. The timing that runs now was not touched.' -ForegroundColor Green
  } else { Write-Host 'The second round is in place already.' -ForegroundColor Green }

  # 3. How far it is.
  $said = @(& "$py\python.exe" $now status)
  $bad = $LASTEXITCODE; $said | ForEach-Object { Write-Host $_ }

  # 4. The second Windows task. It only looks every 30 minutes; while a timing is at work it leaves at once.
  # It takes itself away when both rounds are done; then no new one is made.
  if ("$said" -notlike 'ALL KIRTANS ARE DONE*' -and -not (Get-ScheduledTask -TaskName $second -ErrorAction SilentlyContinue)) {
    $do = New-ScheduledTaskAction -Execute "$py\pythonw.exe" -Argument "`"$now`"" -WorkingDirectory $h
    $when = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(10) -RepetitionInterval (New-TimeSpan -Minutes 30)
    $how = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero)
    Register-ScheduledTask -TaskName $second -Action $do -Trigger $when -Settings $how -ErrorAction SilentlyContinue | Out-Null
    if (-not (Get-ScheduledTask -TaskName $second -ErrorAction SilentlyContinue)) { Say-Stop 'Windows did not accept the second task. The first round goes on as before.' }
    Write-Host 'Round 2 will start by itself when round 1 ends, also after the PC was off.' -ForegroundColor Green
  }
  if ($bad -ne 0) { Say-Stop 'the progress could not be read.' }

  # 5. The listening page.
  $more = @(); if ($NewPage) { $more = @('--new') }
  & "$py\python.exe" "$PSScriptRoot\listening_test.py" --home $h @more
  $page = Join-Path $h 'listening-test\listen.html'
  if ($LASTEXITCODE -eq 0) {
    Write-Host ''; Write-Host 'NOW PLEASE LISTEN to the kirtans on this page. At the end press Copy my answers and send them to me.' -ForegroundColor Cyan
    Write-Host ('The page: ' + $page) -ForegroundColor Cyan
    if (-not $NoOpen) {
      $chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe" | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
      try { if ($chrome) { Start-Process -FilePath $chrome -ArgumentList ('"' + ([Uri]$page).AbsoluteUri + '"') } else { Invoke-Item -LiteralPath $page } }
      catch { Write-Host 'It did not open by itself. Open the page above in Chrome.' -ForegroundColor Yellow }
    }
  } elseif ($LASTEXITCODE -ne 3) { Say-Stop 'the listening page could not be made.' }
} catch { Say-Stop $_.Exception.Message }
exit 0
