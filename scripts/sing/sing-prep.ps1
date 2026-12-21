<#
Sangat Saathi sing-along prep: for every Kirtan library track with karaoke lines (grade A or B), separate the ragi's
voice on this PC, measure the notes the ragi sings in each line (the pitch guide), follow what is sung phrase by phrase
(which words, repeats included, and when each word starts, for the Sing screen's word-by-word fill), and optionally make a backing track.
Runs locally, one track at a time, safe to stop and resume. No Claude and no internet per track.

  -Action setup     check ffmpeg and Python 3.11, make the venv, install the free tools, download the model, self-test
  -Action run       prep the tracks ( -Ids a,b   -Max n   -Backing   -Force   -Threads n )
  -Action status    counts, the track it is on, the last results
  -Action stop      stop after the current track
  -Action deploy    copy the pitch and word timing files marked deployable, and the music-only tracks, to the backend data folder ( -DryRun )

Tracks deleted in the dashboard (DATA_DIR\kirtan-removed.json) are skipped, also when deleted while a run goes on.
Everything it writes, caches and temp files included, stays under -AppRoot (L: by default), never on C:.
-TimingDir: the folder with the kirtan line timing files (default: DATA_DIR\wordsync), e.g. job 228's output.

Windows PowerShell 5.1. Start it from the folder this file is in:
  powershell -ExecutionPolicy Bypass -File ".\sing-prep.ps1" -Action setup
#>
param(
  [ValidateSet('setup', 'run', 'status', 'stop', 'deploy')][string]$Action = 'status',
  [string]$AppRoot = '',
  [string]$DataDir = '',
  [string]$TimingDir = '',
  [string]$PythonExe = '',
  [string[]]$Ids,
  [int]$Max = 0,
  [int]$Threads = 4,
  [switch]$Backing,
  [switch]$Force,
  [switch]$DryRun
)
$ErrorActionPreference = 'Stop'

if (-not $AppRoot) { if ($env:SING_APPROOT) { $AppRoot = $env:SING_APPROOT } else { $AppRoot = 'L:\Gurbani App Data' } }
if (-not $DataDir) { $DataDir = Join-Path $AppRoot 'sangat-saathi-work\data\backend' }
$SingHome = Join-Path $AppRoot 'sing'
$KitDir = $PSScriptRoot
$Venv = Join-Path $SingHome 'venv'
$Py = Join-Path $Venv 'Scripts\python.exe'
$AudioDir = Join-Path $AppRoot 'audio-library\files'
$Timings = $TimingDir
if (-not $Timings) { $Timings = Join-Path $DataDir 'wordsync' }
$RemovedFile = Join-Path $DataDir 'kirtan-removed.json'
$PitchOut = Join-Path $SingHome 'out\pitch'
$BackingOut = Join-Path $SingHome 'out\backing'
$WordsOut = Join-Path $SingHome 'out\words'
$WorkRoot = Join-Path $SingHome 'work'
$LogDir = Join-Path $SingHome 'logs'
$StateDir = Join-Path $SingHome 'state'
$Results = Join-Path $StateDir 'results.csv'
$StopFile = Join-Path $StateDir 'STOP'
$LockFile = Join-Path $StateDir 'run.lock'
$CurrentFile = Join-Path $StateDir 'current.txt'

function Write-Log([string]$Text) {
  $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Text
  Add-Content -Path (Join-Path $LogDir 'sing-prep.log') -Value $line -Encoding UTF8
  Write-Host $line
}

function Stop-WithMessage([string]$Text) {
  Write-Host ''
  Write-Host "STOPPED: $Text" -ForegroundColor Red
  exit 1
}

# Runs the venv's Python with the arguments given, output to two log files. Returns the exit code.
# Start-Process is used so that Python writing to stderr never counts as a PowerShell error.
function Invoke-Python([string[]]$ArgList, [string]$LogBase) {
  $quoted = ($ArgList | ForEach-Object { '"' + $_ + '"' }) -join ' '
  $p = Start-Process -FilePath $Py -ArgumentList $quoted -NoNewWindow -Wait -PassThru `
    -RedirectStandardOutput "$LogBase.out.txt" -RedirectStandardError "$LogBase.err.txt"
  return $p.ExitCode
}

function Get-Tail([string]$Path, [int]$Lines) {
  if (Test-Path $Path) { return ((Get-Content $Path -Tail $Lines -Encoding UTF8) -join ' | ') }
  return ''
}

function Read-JsonFile([string]$Path) {
  try { return (Get-Content $Path -Raw -Encoding UTF8 | ConvertFrom-Json) } catch { return $null }
}

# Track ids deleted from the Kirtan library in the dashboard (removed or deleted forever). Read fresh each time.
function Get-RemovedIds {
  $ids = @{}
  if (-not (Test-Path $RemovedFile)) { return $ids }
  $j = Read-JsonFile $RemovedFile
  if ($null -eq $j) { Stop-WithMessage "$RemovedFile could not be read, so deleted tracks cannot be skipped safely." }
  foreach ($r in @($j.removed)) { if ($r -and $r.id -like 'library:*') { $ids[$r.id.Substring(8)] = $true } }
  foreach ($g in @($j.gone)) { if ($g -and $g -like 'library:*') { $ids[$g.Substring(8)] = $true } }
  return $ids
}

# The tracks to prep: kirtan line timings graded A or B and marked deployable yes, not deleted.
function Get-KaraokeTracks {
  if (-not (Test-Path $Timings)) { Stop-WithMessage "No timing folder at $Timings. Pass -DataDir (backend data folder) or -TimingDir (timing files)." }
  $list = @()
  $removed = Get-RemovedIds
  foreach ($f in (Get-ChildItem -Path $Timings -Filter '*.json' -File)) {
    # Paath word timing files share this folder and can be large: only kirtan files are parsed.
    if (-not (Select-String -Path $f.FullName -Pattern '"kind"\s*:\s*"kirtan"' -Quiet)) { continue }
    $j = Read-JsonFile $f.FullName
    if ($null -eq $j) { continue }
    if ($j.kind -ne 'kirtan') { continue }
    if (($j.grade -ne 'A') -and ($j.grade -ne 'B')) { continue }
    if ($j.deployable -ne 'yes') { continue }
    if ($removed.ContainsKey($f.BaseName)) { continue }
    $list += [pscustomobject]@{ Id = $f.BaseName; Timing = $f.FullName; Grade = $j.grade }
  }
  return $list
}

function Set-ToolEnvironment {
  $env:TORCH_HOME = Join-Path $SingHome 'models\torch'
  $env:HF_HOME = Join-Path $SingHome 'models\hf'
  $env:NUMBA_CACHE_DIR = Join-Path $SingHome 'cache\numba'
  $env:TEMP = Join-Path $SingHome 'tmp'
  $env:TMP = $env:TEMP
  $env:PIP_CACHE_DIR = Join-Path $SingHome 'cache\pip'
  $env:PYTHONIOENCODING = 'utf-8'
  $env:PYTHONDONTWRITEBYTECODE = '1'
}

if (-not (Test-Path (Split-Path $AppRoot -Qualifier))) { Stop-WithMessage "Drive $(Split-Path $AppRoot -Qualifier) is not available. Pass -AppRoot with the folder that holds audio-library." }
foreach ($d in $SingHome, $PitchOut, $BackingOut, $WordsOut, $WorkRoot, $LogDir, $StateDir, (Join-Path $SingHome 'tmp'), (Join-Path $SingHome 'cache\numba'), (Join-Path $SingHome 'cache\pip')) {
  New-Item -ItemType Directory -Force -Path $d | Out-Null
}

# ---------------------------------------------------------------- setup
if ($Action -eq 'setup') {
  # Python and pip print notices on stderr; in Windows PowerShell 5.1 that must not stop the script.
  $ErrorActionPreference = 'Continue'
  Write-Host "Setting up in $SingHome"
  if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Stop-WithMessage 'ffmpeg is not installed. Run this, close and reopen PowerShell, then run setup again:  winget install --id Gyan.FFmpeg -e'
  }
  # Python 3.11: -PythonExe, else the copy under L: (AppRoot\_tools\Python311), else the py launcher.
  $basePy = ''
  foreach ($c in @($PythonExe, (Join-Path $AppRoot '_tools\Python311\python.exe'))) {
    if ($c -and (Test-Path $c)) { $basePy = $c; break }
  }
  if ((-not $basePy) -and (Get-Command py -ErrorAction SilentlyContinue)) {
    $found = & py -3.11 -c "import sys; print(sys.executable)"
    if (($LASTEXITCODE -eq 0) -and $found) { $basePy = ([string]($found | Select-Object -Last 1)).Trim() }
  }
  $pyDir = Join-Path $AppRoot '_tools\Python311'
  if (-not $basePy) { Stop-WithMessage ('Python 3.11 is not installed. Run:  winget install --id Python.Python.3.11 -e --location "' + $pyDir + '"   then run setup again.') }
  & $basePy -c "import sys; assert sys.version_info[:2] == (3, 11); print('Python', sys.version.split()[0], 'at', sys.executable)"
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage ($basePy + ' is not Python 3.11. Pass -PythonExe with the full path of a Python 3.11 python.exe.') }
  foreach ($f in 'sing_stems.py', 'pitch_line.py') {
    if (-not (Test-Path (Join-Path $KitDir $f))) { Stop-WithMessage "$f must be in the same folder as this script ($KitDir)." }
  }
  Set-ToolEnvironment
  if (-not (Test-Path $Py)) {
    Write-Host 'Making the Python environment (one time)...'
    & $basePy -m venv $Venv
    if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'Could not make the Python environment.' }
  }
  Set-ToolEnvironment
  Write-Host 'Installing the free tools (about 1 GB, one time). This takes a while...'
  & $Py -m pip install --upgrade pip
  & $Py -m pip install 'torch==2.5.1' 'torchaudio==2.5.1'
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'torch did not install. Paste the last 20 lines above.' }
  & $Py -m pip install 'demucs==4.0.1' 'numpy==1.26.4' 'librosa==0.10.2.post1' 'soundfile==0.12.1' 'faster-whisper==1.1.1'
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'demucs or librosa did not install. Paste the last 20 lines above.' }
  Write-Host 'Downloading the voice separation model (one time, about 80 MB)...'
  & $Py -c "from demucs.pretrained import get_model; get_model('htdemucs'); print('model ready')"
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'The model did not download. Check the internet connection and run setup again.' }
  Write-Host 'Self-test of the pitch finder (A3, silence, E4)...'
  & $Py -I (Join-Path $KitDir 'pitch_line.py') --selftest
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'The pitch self-test failed. Paste the lines above.' }
  $tracks = @(Get-KaraokeTracks)
  Write-Host ''
  Write-Host "SETUP OK. Tracks with karaoke lines found: $($tracks.Count)" -ForegroundColor Green
  Write-Host 'Next, try one track:  powershell -ExecutionPolicy Bypass -File ".\sing-prep.ps1" -Action run -Max 1'
  exit 0
}

if (-not (Test-Path $Py) -and ($Action -eq 'run')) { Stop-WithMessage 'Run -Action setup first.' }

# ---------------------------------------------------------------- stop
if ($Action -eq 'stop') {
  Set-Content -Path $StopFile -Value (Get-Date -Format s) -Encoding ASCII
  Write-Host 'The run will stop after the track it is on.'
  exit 0
}

# ---------------------------------------------------------------- status
if ($Action -eq 'status') {
  $tracks = @(Get-KaraokeTracks)
  $done = @(Get-ChildItem -Path $PitchOut -Filter '*.json' -File -ErrorAction SilentlyContinue)
  $rows = @()
  if (Test-Path $Results) { $rows = @(Import-Csv $Results) }
  $deployable = @($rows | Where-Object { $_.deployable -eq 'yes' } | Select-Object -ExpandProperty id -Unique)
  $failed = @($rows | Where-Object { $_.status -ne 'done' } | Select-Object -ExpandProperty id -Unique)
  $running = $false
  if (Test-Path $LockFile) {
    $procId = (Get-Content $LockFile -Raw).Trim()
    if ($procId -and (Get-Process -Id $procId -ErrorAction SilentlyContinue)) { $running = $true }
  }
  Write-Host "Tracks with karaoke lines : $($tracks.Count)"
  Write-Host "Pitch files made          : $($done.Count)"
  Write-Host "Good enough to use        : $($deployable.Count)"
  Write-Host "Failed or no audio (any) : $($failed.Count)"
  Write-Host "Backing tracks made       : $(@(Get-ChildItem -Path $BackingOut -Filter '*.m4a' -File -ErrorAction SilentlyContinue).Count)"
  if ($running) { Write-Host "Running now on            : $((Get-Content $CurrentFile -Raw -ErrorAction SilentlyContinue))" } else { Write-Host 'Running now               : no' }
  if ($rows.Count) {
    Write-Host ''
    Write-Host 'Last 5 results:'
    $rows | Select-Object -Last 5 | Format-Table -AutoSize | Out-String | Write-Host
  }
  exit 0
}

# ---------------------------------------------------------------- deploy
if ($Action -eq 'deploy') {
  $dest = Join-Path $DataDir 'singpitch'
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  $n = 0
  $removed = Get-RemovedIds
  foreach ($f in (Get-ChildItem -Path $PitchOut -Filter '*.json' -File)) {
    $j = Read-JsonFile $f.FullName
    if (($null -eq $j) -or ($j.kind -ne 'sing-pitch') -or ($j.deployable -ne 'yes')) { continue }
    if ($removed.ContainsKey($f.BaseName)) { continue }
    $n++
    if ($DryRun) { Write-Host "would copy $($f.Name)" } else { Copy-Item -Force $f.FullName (Join-Path $dest $f.Name) }
  }
  if ($DryRun) { Write-Host "$n pitch files would be copied to $dest" } else { Write-Log "deploy: $n pitch files copied to $dest" }
  # The music-only tracks (made with -Backing) go to DATA_DIR\singbacking, for Music only in Sing Kirtan.
  $bdest = Join-Path $DataDir 'singbacking'
  $b = 0
  foreach ($f in (Get-ChildItem -Path $BackingOut -Filter '*.m4a' -File -ErrorAction SilentlyContinue)) {
    if ($removed.ContainsKey($f.BaseName)) { continue }
    $b++
    if ($DryRun) { Write-Host "would copy $($f.Name)" } else { New-Item -ItemType Directory -Force -Path $bdest | Out-Null; Copy-Item -Force $f.FullName (Join-Path $bdest $f.Name) }
  }
  if ($DryRun) { Write-Host "$b music-only tracks would be copied to $bdest" } else { Write-Log "deploy: $b music-only tracks copied to $bdest" }
  # The word timings (when each word is sung) go to DATA_DIR\singwords, for the Sing screen's word-by-word fill.
  $wdest = Join-Path $DataDir 'singwords'
  $w = 0
  foreach ($f in (Get-ChildItem -Path $WordsOut -Filter '*.json' -File -ErrorAction SilentlyContinue)) {
    $j = Read-JsonFile $f.FullName
    if (($null -eq $j) -or ($j.kind -ne 'sing-words') -or ($j.deployable -ne 'yes')) { continue }
    if ($removed.ContainsKey($f.BaseName)) { continue }
    $w++
    if ($DryRun) { Write-Host "would copy $($f.Name)" } else { New-Item -ItemType Directory -Force -Path $wdest | Out-Null; Copy-Item -Force $f.FullName (Join-Path $wdest $f.Name) }
  }
  if ($DryRun) { Write-Host "$w word timing files would be copied to $wdest" } else { Write-Log "deploy: $w word timing files copied to $wdest" }
  exit 0
}

# ---------------------------------------------------------------- run
if (Test-Path $LockFile) {
  $procId = (Get-Content $LockFile -Raw).Trim()
  if ($procId -and (Get-Process -Id $procId -ErrorAction SilentlyContinue)) { Stop-WithMessage "A run is already going (process $procId). Use -Action status." }
}
Set-Content -Path $LockFile -Value $PID -Encoding ASCII
if (Test-Path $StopFile) { Remove-Item -Force $StopFile }
if (-not (Test-Path $Results)) { Set-Content -Path $Results -Value 'when,id,status,seconds,voiced,deployable,backing,note' -Encoding UTF8 }
Set-ToolEnvironment

$tracks = @(Get-KaraokeTracks)
if ($Ids) { $tracks = @($tracks | Where-Object { $Ids -contains $_.Id }) }
Write-Log "run: $($tracks.Count) tracks with karaoke lines; backing tracks: $([bool]$Backing)"
$count = 0
try {
  foreach ($t in $tracks) {
    if (Test-Path $StopFile) { Write-Log 'run: stopped by request'; break }
    if ((Get-RemovedIds).ContainsKey($t.Id)) { Write-Log "track $($t.Id): deleted in the dashboard, skipped"; continue }
    if (($Max -gt 0) -and ($count -ge $Max)) { break }
    $pitchFile = Join-Path $PitchOut ($t.Id + '.json')
    $backFile = Join-Path $BackingOut ($t.Id + '.m4a')
    $wordsFile = Join-Path $WordsOut ($t.Id + '.json')
    $needPitch = $Force -or -not (Test-Path $pitchFile)
    $needWords = $Force -or -not (Test-Path $wordsFile)
    $needBack = $Backing -and ($Force -or -not (Test-Path $backFile))
    if (-not $needPitch -and -not $needBack -and -not $needWords) { continue }
    $audio = Join-Path $AudioDir ($t.Id + '.mp3')
    $stamp = Get-Date -Format 's'
    if (-not (Test-Path $audio)) {
      Add-Content -Path $Results -Value "$stamp,$($t.Id),no-audio,0,,,,$audio not found" -Encoding UTF8
      continue
    }
    $count++
    Set-Content -Path $CurrentFile -Value "$($t.Id) since $stamp" -Encoding UTF8
    Write-Log "track $($t.Id) (grade $($t.Grade)): separating"
    $work = Join-Path $WorkRoot $t.Id
    New-Item -ItemType Directory -Force -Path $work | Out-Null
    $logBase = Join-Path $LogDir $t.Id
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $status = 'done'; $note = ''; $voiced = ''; $deployable = ''
    try {
      $vocals = Join-Path $work 'vocals.wav'
      $sepArgs = @((Join-Path $KitDir 'sing_stems.py'), $audio, $vocals, '--threads', "$Threads")
      if ($needBack) { $sepArgs += @('--backing', $backFile) }
      $code = Invoke-Python $sepArgs "$logBase.sep"
      if ($code -ne 0) { throw ('separation failed: ' + (Get-Tail "$logBase.sep.err.txt" 3)) }
      if ($needPitch) {
        Write-Log "track $($t.Id): measuring the notes"
        $code = Invoke-Python @('-I', (Join-Path $KitDir 'pitch_line.py'), '--vocals', $vocals, '--timing', $t.Timing, '--out', $pitchFile) "$logBase.pitch"
        if ($code -ne 0) { throw ('pitch failed: ' + (Get-Tail "$logBase.pitch.err.txt" 3)) }
      }
      if ($needWords) {
        Write-Log "track $($t.Id): following the singing phrase by phrase"
        $wordArgs = @('-I', (Join-Path $KitDir 'sing_phrases.py'), '--vocals', $vocals, '--timing', $t.Timing, '--out', $wordsFile)
        # The rest of the shabad from BaniDB (the line timings may have missed a line the ragi sings), and an opening line
        # from another shabad when one is listed in sing\queries\<id>.txt (first letters, one a line). Needs the internet;
        # without it the phrases follow the timed lines only.
        $extraFile = Join-Path $work 'extra.json'
        $qDir = Join-Path $SingHome 'queries'
        $code = Invoke-Python @('-I', (Join-Path $KitDir 'sing_banidb.py'), '--timing', $t.Timing, '--id', $t.Id, '--out', $extraFile, '--queries', $qDir) "$logBase.banidb"
        if (($code -eq 0) -and (Test-Path $extraFile)) { $wordArgs += @('--extra', $extraFile) } else { Write-Log "track $($t.Id): BaniDB not reached, following the timed lines only" }
        $code = Invoke-Python $wordArgs "$logBase.words"
        if ($code -ne 0) { throw ('word timing failed: ' + (Get-Tail "$logBase.words.err.txt" 3)) }
      }
      $j = Read-JsonFile $pitchFile
      if ($j) { $voiced = $j.voiced_in_lines; $deployable = $j.deployable }
    } catch {
      $status = 'failed'; $note = ($_.Exception.Message -replace '[,\r\n]', ' ')
    } finally {
      Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
    }
    $secs = [int]$clock.Elapsed.TotalSeconds
    $back = ''
    if (Test-Path $backFile) { $back = 'yes' }
    Add-Content -Path $Results -Value "$stamp,$($t.Id),$status,$secs,$voiced,$deployable,$back,$note" -Encoding UTF8
    Write-Log "track $($t.Id): $status in $secs s, voiced $voiced, usable $deployable $note"
  }
} finally {
  Remove-Item -Force $LockFile -ErrorAction SilentlyContinue
  Remove-Item -Force $CurrentFile -ErrorAction SilentlyContinue
}
Write-Log "run: finished, $count tracks worked on"
Write-Host 'Next:  powershell -ExecutionPolicy Bypass -File ".\sing-prep.ps1" -Action status'
