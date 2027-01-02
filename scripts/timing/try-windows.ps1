<#
Tries round2.ps1 and deploy-a.ps1 on a Windows computer of GitHub (.github/workflows/timing-ps.yml), with Windows PowerShell 5.1,
in a small copy of the owner's folders: the program of 1 January is at work as a Windows task when round2.ps1 is run, then both
rounds go to their end through the real tasks, with one hard stop in the middle as when the PC goes off. Only the sound model, the
separator and the search for the shabad are stand-ins. Never for the owner's PC: it makes and removes Windows tasks with the same names.
#>
param([string]$Root)
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Only for the trial on GitHub.' }
if ($PSVersionTable.PSVersion.Major -ne 5) { throw "This is PowerShell $($PSVersionTable.PSVersion), not 5" }
function Must($ok, $what) { if (-not $ok) { Show-Logs; throw "FAILED: $what" }; Write-Host "ok   $what" }
function Put($f, $s) { New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null; [IO.File]::WriteAllText($f, $s) }
function Show-Logs { foreach ($f in "$h\_state\run.log", "$h\_state\console.log", "$h\calls.txt") { if (Test-Path $f) { Write-Host "--- $f"; Get-Content $f -Tail 30 } } }
function Wait-For($ok, $what, $secs = 120) { for ($i = 0; $i -lt $secs; $i++) { if (& $ok) { break }; Start-Sleep 1 }; Must (& $ok) $what }
function Task($name) { Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue }
function Calls { @(Get-Content "$h\calls.txt" -ErrorAction SilentlyContinue) }
function Run-Lock { try { Get-Content -Raw "$h\_state\run.lock" | ConvertFrom-Json } catch { $null } }
$one = 'Sangat Saathi kirtan timing'; $two = 'Sangat Saathi kirtan timing 2'
$h = "$Root\timing-kirtan-remaining"; $live = "$Root\overnight\live-data"; $app = "$h\app\scripts\timing"; $own = "$Root\Gurmat recordings"
python -m venv --without-pip "$Root\timing\venv"; python -m venv --without-pip "$Root\timing\sep-venv"
Copy-Item -Recurse $PSScriptRoot $app -Force
Copy-Item "$PSScriptRoot\testdata\keep_going-1jan.py" "$h\keep_going.py"
Put "$h\keep_going.json" (@{ path = @((Split-Path (Get-Command node.exe).Source)) } | ConvertTo-Json)
Put "$Root\timing\kirtanwork\kirtan\sggs-lines.json" '{}'
# The stand-ins. Each says at which Windows priority it ran; a recording takes 10 seconds.
$prio = "import ctypes, os`r`nfrom ctypes import wintypes`r`ndef prio(who):`r`n    k = ctypes.windll.kernel32; k.GetCurrentProcess.restype = wintypes.HANDLE; k.GetPriorityClass.argtypes = [wintypes.HANDLE]`r`n    open(os.path.join(os.environ['KR_HOME'], 'prio.txt'), 'a').write(who + ' ' + hex(k.GetPriorityClass(k.GetCurrentProcess())) + '\n')`r`n"
Put "$app\numpy.py" "float32 = 'f'`r`n"
Put "$app\engine.py" ($prio + @'
import time
SR = 16000
def decode(p): return [1 if str(p).endswith('vocals.wav') else 0] * 32000
class Em:
    shape = (100, 31)
    def __init__(s, v): s.v = v
    def astype(s, t): return s
    def tobytes(s): return bytes([s.v])
class Model:
    def __init__(s, kind, threads): pass
    def emissions(s, pcm): prio('model'); time.sleep(10); return Em(pcm[0])
'@)
Put "$app\separate.py" ($prio + "import sys`r`nprio('separator')`r`nopen(sys.argv[2], 'wb').write(b'x')`r`n")
Put "$h\app\scripts\kirtan-sync\kirtan-sync.cjs" @'
const fs = require("fs"), p = require("path"), id = process.argv[3], d = p.join(process.env.KIRTAN_WORK, "kirtan", id), voice = fs.readFileSync(d + "/emis.f32")[0];
fs.appendFileSync(p.join(process.env.KR_HOME, "calls.txt"), (voice ? "voice " : "first ") + id + "\n");
const g = voice ? (id.endsWith("1") ? "A" : "B") : id.endsWith("3") ? "A" : "B";
fs.writeFileSync(d + "/report.txt", `x\ngrade ${g}, deployable yes\nsinging explained ${voice ? 90 : 60}%`);
fs.writeFileSync(d + "/lines.json", JSON.stringify({ id, kind: "kirtan", bani_or_shabad: "Shabad 1", method: voice ? "voice" : "first", avg_conf: -0.4, grade: g, deployable: "yes", duration: 60, lines: [{ id: 5, shabad: 1, ang: 1, line: 1, gur: "test" }], sequence: [{ line_id: 5, ang: 1, line: 1, start: 3, end: 9, conf: -0.3 }] }));
'@
$done = 1..12 | ForEach-Object { 'a{0:d11}' -f $_ }; $todo = 1..3 | ForEach-Object { 'c{0:d11}' -f $_ }; $mine = 'd000000000000001'
Put "$live\library.json" (@{ tracks = @($done + $todo | ForEach-Object { @{ id = $_; heading = 'Kirtan and Shabads'; title = "Title $_"; artist = "Ragi $_"; url = 'x'; approved = $true } }) } | ConvertTo-Json -Depth 5)
Put "$live\kirtan-local.json" (@{ format = 'sangat-saathi/kirtan-local@1'; root = $own; items = @(@{ id = $mine; file = 'Bhai A/My recording #1 50%.mp3'; ragi = 'Own ragi'; title = 'My recording'; bytes = 5 }) } | ConvertTo-Json -Depth 5)
Put "$own\Bhai A\My recording #1 50%.mp3" 'x'
foreach ($id in $done + $todo) { Put "$Root\audio-library\files\$id.mp3" 'x' }
foreach ($id in $done) { Put "$h\$id\lines.json" ('{"id":"' + $id + '","kind":"kirtan","bani_or_shabad":"Shabad 1","method":"test","avg_conf":-0.4,"grade":"A","deployable":"yes","duration":60,"lines":[{"id":5,"shabad":1,"ang":1,"line":1,"gur":"test"}],"sequence":[{"line_id":5,"ang":1,"line":1,"start":3,"end":9,"conf":-0.3}]}') }
$round2 = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSScriptRoot\round2.ps1", '-Root', $Root, '-NoOpen')
try {
  # The program of 1 January at work, started by its own Windows task (handover/kirtan-timing/block.ps1).
  $do = New-ScheduledTaskAction -Execute "$Root\timing\venv\Scripts\pythonw.exe" -Argument "`"$h\keep_going.py`"" -WorkingDirectory $h
  $when = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 30)
  $how = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero)
  Register-ScheduledTask -TaskName $one -Action $do -Trigger $when -Settings $how | Out-Null
  Start-ScheduledTask -TaskName $one; Wait-For { @(Calls).Count -ge 1 } 'the program of 1 January is at work'
  Remove-Item "$app\stems.py" # read by the program at work already; round2.ps1 puts it back for the next one
  $old = (Run-Lock).pid

  $reader = [IO.File]::Open("$h\keep_going.py", 'Open', 'Read', 'ReadWrite, Delete')  # as Windows reads a program while it is replaced
  $said = (powershell.exe @round2) -join "`n"; Write-Host $said; Must ($LASTEXITCODE -eq 0) 'round2.ps1 the first time'; $reader.Close()
  Must ($said -match 'The kirtan timing is at work now') 'it says that the timing is at work'
  Must ((Get-FileHash "$h\keep_going.py").Hash -eq (Get-FileHash "$PSScriptRoot\keep_going.py").Hash) 'the new program is in place'
  Must (@(Get-ChildItem "$h\keep_going-before-*.py").Count -eq 1) 'the old one is kept'
  Must (Test-Path "$app\stems.py") 'a missing part was put there'
  $t = Task $two; Must ($t.Triggers[0].Repetition.Interval -eq 'PT30M') 'the second task, every 30 minutes'
  Must ($t.Actions[0].Arguments -eq "`"$h\keep_going.py`"") 'the second task starts the right file'
  Must (Test-Path "$h\listening-test\listen.html") 'the listening page'
  Must (-not (Test-Path "$live\wordsync")) 'nothing went into the app'
  Start-ScheduledTask -TaskName $two; Start-Sleep 5
  Must ((Run-Lock).pid -eq $old -and (Get-Process -Id $old)) 'the running timing is the same one, and the second task left at once'
  powershell.exe @round2; Must ($LASTEXITCODE -eq 0 -and @(Get-ChildItem "$h\keep_going-before-*.py").Count -eq 1) 'round2.ps1 again changes nothing'
  Wait-For { -not (Task $one) } 'round 1 went to its end and took its own task away'
  Must (@(Calls | Where-Object { $_ -like 'first *' }).Count -eq 4 -and (Calls | Select-Object -Unique).Count -eq @(Calls).Count) 'round 1: each of the four once'
  Must ($null -ne (Task $two)) 'the second task is still there'

  # Round 2, cut off in the middle; the process number in its lock then belongs to another program, as after a restart.
  if (-not (Run-Lock)) { Start-ScheduledTask -TaskName $two }
  Wait-For { @(Calls | Where-Object { $_ -like 'voice *' }).Count -ge 1 } 'round 2 is at work, started by the second task'
  Stop-Process -Id (Run-Lock).pid -Force; Start-Sleep 5
  Put "$h\_state\run.lock" ('{"pid": ' + $PID + ', "processStart": 1}'); Put "$h\summary-voice.csv" 'id'
  $excel = [IO.File]::Open("$h\summary-voice.csv", 'Open', 'ReadWrite', 'Read')  # the list is open in Excel
  Start-ScheduledTask -TaskName $two; Wait-For { -not (Task $two) } 'round 2 went on after the cut, to its end, and took its task away' 240; $excel.Close()
  Must (Test-Path "$h\summary-waiting.jsonl") 'the open list did not stop it'
  $grade = { param($id) (Get-Content -Raw "$h\$id\lines.json" | ConvertFrom-Json).grade }
  Must ((& $grade $todo[0]) -eq 'A' -and (& $grade $todo[1]) -eq 'B' -and (& $grade $mine) -eq 'A') 'the better grades are kept'
  Must ((Get-Content -Raw "$h\_first\$mine\lines.json" | ConvertFrom-Json).grade -eq 'B') 'the first result is kept too'
  Must (-not (Test-Path "$h\_stems")) 'no voice file is left'
  $p = @(Get-Content "$h\prio.txt" | Select-Object -Unique); Write-Host ($p -join ', '); Must (-not @($p | Where-Object { $_ -notmatch ' 0x(4000|40)$' })) 'the model and the separator ran at low priority'
  $said = (powershell.exe @round2) -join "`n"; Write-Host $said; Must ($LASTEXITCODE -eq 0 -and $said -match 'ALL KIRTANS ARE DONE' -and -not (Task $two)) 'after both rounds round2.ps1 makes no task again'

  $go = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSScriptRoot\deploy-a.ps1", '-Root', $Root)
  powershell.exe @go; Must ($LASTEXITCODE -eq 1 -and -not (Test-Path "$live\wordsync")) 'deploy-a.ps1 refuses before he has listened'
  $test = (Get-Content -Raw "$h\listening-test\tests.json" | ConvertFrom-Json)[0]; $n = 0
  $code = 'CODE ' + $test.test + ' ' + (($test.picks | ForEach-Object { $n++; $_ + $(if ($n -eq 1) { '=W' } else { '=R' }) }) -join ' ')
  $said = (powershell.exe @go -Answers $code) -join "`n"; Write-Host $said; Must ($LASTEXITCODE -eq 0 -and $said -match 'voice alone: 2') 'deploy-a.ps1 with his answers; round 2 waits'
  Must (@(Get-ChildItem "$live\wordsync\*.json").Count -eq 12 -and -not (Test-Path ("$live\wordsync\" + $test.picks[0] + '.json'))) '12 of 13 are in, the wrong one is not'
  powershell.exe @go -Undo; Must (@(Get-ChildItem "$live\wordsync\*.json").Count -eq 0) 'taken back'
} finally { $one, $two | ForEach-Object { Unregister-ScheduledTask -TaskName $_ -Confirm:$false -ErrorAction SilentlyContinue } }
Write-Host 'ALL OK'
