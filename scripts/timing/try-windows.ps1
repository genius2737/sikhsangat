<#
Tries round2.ps1 and deploy-a.ps1 on a Windows computer of GitHub (.github/workflows/timing-ps.yml), with Windows PowerShell 5.1,
in a small copy of the owner's folders. Never for the owner's PC: it makes and removes Windows tasks with the same names.
#>
param([string]$Root)
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Only for the trial on GitHub.' }
if ($PSVersionTable.PSVersion.Major -ne 5) { throw "This is PowerShell $($PSVersionTable.PSVersion), not 5" }
function Must($ok, $what) { if (-not $ok) { throw "FAILED: $what" }; Write-Host "ok   $what" }
function Put($f, $s) { New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null; [IO.File]::WriteAllText($f, $s) }
$h = "$Root\timing-kirtan-remaining"; $live = "$Root\overnight\live-data"
python -m venv --without-pip "$Root\timing\venv"
Copy-Item -Recurse $PSScriptRoot "$h\app\scripts\timing" -Force
Remove-Item "$h\app\scripts\timing\stems.py"
Copy-Item "$PSScriptRoot\testdata\keep_going-1jan.py" "$h\keep_going.py"
Put "$h\keep_going.json" (@{ path = @('C:\nowhere') } | ConvertTo-Json)
$ids = 1..12 | ForEach-Object { 'a{0:d11}' -f $_ }
Put "$live\library.json" (@{ tracks = @($ids | ForEach-Object { @{ id = $_; heading = 'Kirtan and Shabads'; title = "Title $_"; artist = "Ragi $_"; url = 'x'; approved = $true } }) } | ConvertTo-Json -Depth 5)
foreach ($id in $ids) {
  Put "$Root\audio-library\files\$id.mp3" 'x'
  Put "$h\$id\lines.json" ('{"id":"' + $id + '","kind":"kirtan","bani_or_shabad":"Shabad 1","method":"test","avg_conf":-0.4,"grade":"A","deployable":"yes","duration":60,"lines":[{"id":5,"shabad":1,"ang":1,"line":1,"gur":"test"}],"sequence":[{"line_id":5,"ang":1,"line":1,"start":3,"end":9,"conf":-0.3}]}')
}
$round2 = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSScriptRoot\round2.ps1", '-Root', $Root, '-NoOpen')
try {
  $reader = [IO.File]::Open("$h\keep_going.py", 'Open', 'Read', 'ReadWrite, Delete')  # as Windows reads a program while it is replaced
  powershell.exe @round2; Must ($LASTEXITCODE -eq 0) 'round2.ps1 the first time'; $reader.Close()
  Must ((Get-FileHash "$h\keep_going.py").Hash -eq (Get-FileHash "$PSScriptRoot\keep_going.py").Hash) 'the new program is in place'
  Must (@(Get-ChildItem "$h\keep_going-before-*.py").Count -eq 1) 'the old one is kept'
  Must (Test-Path "$h\app\scripts\timing\stems.py") 'a missing part was put there'
  $t = Get-ScheduledTask -TaskName 'Sangat Saathi kirtan timing 2'; Must ($t.Triggers[0].Repetition.Interval -eq 'PT30M') 'the second task, every 30 minutes'
  Must ($t.Actions[0].Arguments -eq "`"$h\keep_going.py`"") 'the second task starts the right file'
  Must (Test-Path "$h\listening-test\listen.html") 'the listening page'
  Must (-not (Test-Path "$live\wordsync")) 'nothing went into the app'
  powershell.exe @round2; Must ($LASTEXITCODE -eq 0 -and @(Get-ChildItem "$h\keep_going-before-*.py").Count -eq 1) 'round2.ps1 again changes nothing'
  Start-ScheduledTask -TaskName 'Sangat Saathi kirtan timing 2'; Start-Sleep 20
  Write-Host ('The task ran, last result ' + (Get-ScheduledTaskInfo -TaskName 'Sangat Saathi kirtan timing 2' -ErrorAction SilentlyContinue).LastTaskResult)
  if (Test-Path "$h\_state\run.log") { Get-Content "$h\_state\run.log" -Tail 5 }

  $go = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSScriptRoot\deploy-a.ps1", '-Root', $Root)
  powershell.exe @go; Must ($LASTEXITCODE -eq 1 -and -not (Test-Path "$live\wordsync")) 'deploy-a.ps1 refuses before he has listened'
  $test = (Get-Content -Raw "$h\listening-test\tests.json" | ConvertFrom-Json)[0]; $n = 0
  $code = 'CODE ' + $test.test + ' ' + (($test.picks | ForEach-Object { $n++; $_ + $(if ($n -eq 1) { '=W' } else { '=R' }) }) -join ' ')
  powershell.exe @go -Answers $code; Must ($LASTEXITCODE -eq 0) 'deploy-a.ps1 with his answers'
  Must (@(Get-ChildItem "$live\wordsync\*.json").Count -eq 11 -and -not (Test-Path ("$live\wordsync\" + $test.picks[0] + '.json'))) '11 of 12 are in, the wrong one is not'
  powershell.exe @go -Undo; Must (@(Get-ChildItem "$live\wordsync\*.json").Count -eq 0) 'taken back'
} finally { 'Sangat Saathi kirtan timing', 'Sangat Saathi kirtan timing 2' | ForEach-Object { Unregister-ScheduledTask -TaskName $_ -Confirm:$false -ErrorAction SilentlyContinue } }
Write-Host 'ALL OK'
