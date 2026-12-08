# GO-LIVE.ps1 - put the merged develop on the LIVE app. Windows PowerShell 5.1.
# NOTHING here has been run. Read GO-LIVE-README.md first, and do the phone test first.
#
#   $env:ADMIN_PASSWORD = '...'      # type it yourself in this window; the script never prints or saves it
#   powershell -NoProfile -ExecutionPolicy Bypass -File "I:\Gurbani App Data\GO-LIVE.ps1"
#
# Every step stops the script on the first error. Steps 1-4 only copy and build; the live app keeps running
# untouched until step 5. Everything is on I: (temporary files on L:).
#
# Optional parameters:
#   -ApiUrl   public address of the live backend (for the web build). Default: read from SHARE-LINK.txt.
#   -WordsyncFrom   folder holding the preview's mehnga-*.json timing files.
#   -SkipWordsync   do not copy timing files (step 4).
[CmdletBinding()]
param(
    [string]$ApiUrl = '',
    [string]$WordsyncFrom = 'I:\Gurbani App Data\preview\data\wordsync',
    [switch]$SkipWordsync
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2

# ---- fixed places (how the live app is run today: see GO-LIVE-README.md) ----
$home_    = 'I:\Gurbani App Data'
$work     = "$home_\sangat-saathi-work"          # live folder
$data     = "$work\data\backend"                 # live data folder (DATA_DIR)
$webLive  = "$work\web-dist"                     # live web build, served by serve.js
$serveJs  = "$work\serve.js"
$apiPort  = 4000
$webPort  = 8083
$sehajDir = "$home_\audio-library\sehaj-paath-mehnga-singh"
$repoUrl  = 'https://github.com/punjabiworld2737/sangat-saathi.git'
$stamp    = Get-Date -Format 'yyyyMMdd-HHmm'
$release  = "$work\releases\develop-$stamp"
$backup   = "$work\data\backend-backup-$stamp"
$wsBackup = "$work\data\wordsync-backup-$stamp"
$webNew   = "$work\web-dist-new-$stamp"
$webOld   = "$work\web-dist-old-$stamp"
$rollbackFile = "$work\ROLLBACK-$stamp.txt"

$script:done = @{ backup = $false; wordsync = $false; webSwap = $false; backendStopped = $false; backendStarted = $false }

function Say($m)  { Write-Host $m -ForegroundColor Cyan }
function Fail($m) { throw $m }
function Run-Native([string]$what, [scriptblock]$cmd) {
    & $cmd
    if ($LASTEXITCODE -ne 0) { Fail "$what failed (exit code $LASTEXITCODE)." }
}
function Test-OnI([string]$p) { return $p.StartsWith('I:\') }

function Get-RollbackText {
    $oldNote = if ($script:done.webSwap) { "$webOld" } else { '(web build was not swapped)' }
    @"
HOW TO ROLL BACK (run these in Windows PowerShell 5.1; nothing here contains a password)

 1. Stop the new backend (only the one listening on port $apiPort):
      Get-NetTCPConnection -LocalPort $apiPort -State Listen | ForEach-Object { Stop-Process -Id `$_.OwningProcess }
 2. Put the data folder back:
      Rename-Item "$data" "backend-bad-$stamp"
      Copy-Item "$backup" "$data" -Recurse
    (Only the timing files? Instead:
      Remove-Item "$data\wordsync" -Recurse ; Copy-Item "$wsBackup" "$data\wordsync" -Recurse )
 3. Put the old web build back (if step 3 had swapped it):
      Rename-Item "$webLive" "web-dist-bad-$stamp" ; Rename-Item "$oldNote" "web-dist"
 4. Start the old code again. The old checkout is "$work\sangat-saathi". Set the same settings as below, then:
      `$env:DATA_DIR = "$data" ; `$env:PORT = "$apiPort" ; `$env:SEHAJ_AUDIO_DIR = "$sehajDir"
      `$env:TRUST_PROXY = "1" ; `$env:ADMIN_PASSWORD = <your password, typed by you>
      Set-Location "$work\sangat-saathi\backend" ; node server.js
 5. Check: Invoke-WebRequest -UseBasicParsing http://localhost:$apiPort/api/content
 6. Tell users nothing; the new release folder "$release" can stay for later.
"@
}
function Show-Rollback {
    $t = Get-RollbackText
    Write-Host ''
    Write-Host $t -ForegroundColor Yellow
    try {
        if ((Test-Path $work) -and $script:done.backup) { Set-Content -Path $rollbackFile -Value $t -Encoding ASCII; Write-Host "(Also saved in $rollbackFile)" }
    } catch { }
}

try {
    # ---------------- 0. Checks before anything is touched ----------------
    Say '0/7 Checking first...'
    if (-not $env:ADMIN_PASSWORD -or $env:ADMIN_PASSWORD.Length -lt 12) {
        Fail 'ADMIN_PASSWORD is not set in this window (or shorter than 12 characters). Set it yourself, then run again. It is not printed or saved.'
    }
    if ($env:ADMIN_PASSWORD -eq 'change-me') { Fail 'ADMIN_PASSWORD is still the default. Choose a new long password.' }
    foreach ($p in $work, $data, $webLive, $serveJs) { if (-not (Test-Path $p)) { Fail "Not found: $p" } }
    foreach ($p in $work, $release, $backup, $webNew) { if (-not (Test-OnI $p)) { Fail "Must be on I: : $p" } }
    if (-not (Test-Path 'L:\')) { Fail 'Drive L: is not available (temporary files go there).' }
    $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
    foreach ($c in 'git','node','npm','npx') { if (-not (Get-Command $c -ErrorAction SilentlyContinue)) { Fail "$c was not found." } }
    $tmp = 'L:\go-live-temp'
    New-Item -ItemType Directory -Force $tmp | Out-Null
    $env:TEMP = $tmp; $env:TMP = $tmp
    $env:npm_config_cache = "$home_\npm-cache"
    if (-not (Test-Path $sehajDir)) { Fail "Sehaj Paath audio folder not found: $sehajDir" }
    if (Test-Path $release) { Fail "$release already exists." }
    if (-not $SkipWordsync) {
        if (-not (Test-Path $WordsyncFrom)) { Fail "Timing folder not found: $WordsyncFrom" }
        $mehnga = @(Get-ChildItem $WordsyncFrom -Filter 'mehnga-*.json')
        if ($mehnga.Count -lt 100) { Fail "Only $($mehnga.Count) mehnga-*.json files in $WordsyncFrom (expected about 119)." }
        Say "    $($mehnga.Count) Mehnga timing files found."
    }
    if (-not $ApiUrl) {
        $lines = @(Get-Content "$work\SHARE-LINK.txt")
        if ($lines.Count -ge 2 -and ($lines[1] -match 'https://[a-z0-9.-]+')) { $ApiUrl = $Matches[0] }
    }
    if ($ApiUrl -notmatch '^https?://') { Fail 'No public address for the live backend. Pass -ApiUrl https://... (the address people reach the backend on).' }
    Say "    Web build will talk to: $ApiUrl"
    if (Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -match 'share-watch\.ps1' }) {
        Fail 'share-watch.ps1 is running. It would restart the OLD backend behind this script. Close that window first (close only that window), then run again.'
    }

    # ---------------- 1. Back up the live data folder ----------------
    Say "1/7 Backing up the live data folder to $backup ..."
    if (Test-Path $backup) { Fail "$backup already exists." }
    Copy-Item $data $backup -Recurse
    $a = @(Get-ChildItem $data -Recurse -File).Count
    $b = @(Get-ChildItem $backup -Recurse -File).Count
    if ($a -ne $b) { Fail "Backup has $b files, the data folder has $a. Not continuing." }
    $script:done.backup = $true
    Say "    Backed up $a files."

    # ---------------- 2. Fresh copy of the merged develop ----------------
    Say "2/7 Getting develop into a fresh folder $release ..."
    New-Item -ItemType Directory -Force "$work\releases" | Out-Null
    Run-Native 'git clone' { git clone --quiet --branch develop --single-branch $repoUrl $release }
    $commit = (git -C $release rev-parse --short HEAD)
    Say "    develop is at commit $commit."
    if (-not (Select-String -Path "$release\backend\server.js" -Pattern 'SEHAJ_AUDIO_DIR' -Quiet)) {
        Fail 'This develop does not have Sehaj Paath (SEHAJ_AUDIO_DIR) yet. Merge the Sehaj Paath PRs into develop first.'
    }

    # ---------------- 3. Install and build ----------------
    Say '3/7 Installing packages and building the web app (several minutes)...'
    Push-Location $release
    try {
        Run-Native 'npm ci' { npm ci --no-audit --no-fund }
        Run-Native 'typecheck' { npm run typecheck }
        $env:EXPO_PUBLIC_API_URL = $ApiUrl
        Run-Native 'web build' { npx expo export --platform web --output-dir $webNew --clear }
    } finally { Pop-Location }
    if (-not (Test-Path "$webNew\index.html")) { Fail 'The web build made no index.html.' }
    if (Test-Path "$release\tv\scripts\copy-app.js") {
        Run-Native 'TV copy' { node "$release\tv\scripts\copy-app.js" "$webNew\tv" --api $ApiUrl }
    }
    Say '    Build ok. The live app has not been touched yet.'

    # ---------------- 4. Mehnga wordsync timing files ----------------
    if ($SkipWordsync) {
        Say '4/7 Skipped timing files (-SkipWordsync).'
    } else {
        Say '4/7 Copying the Mehnga timing files (backup of the wordsync folder first)...'
        $liveWs = "$data\wordsync"
        if (-not (Test-Path $liveWs)) { New-Item -ItemType Directory $liveWs | Out-Null }
        Copy-Item $liveWs $wsBackup -Recurse
        if (@(Get-ChildItem $liveWs -File).Count -ne @(Get-ChildItem $wsBackup -File).Count) { Fail 'The wordsync backup does not match. Not continuing.' }
        foreach ($f in $mehnga) { Copy-Item $f.FullName "$liveWs\$($f.Name)" -Force }
        $got = @(Get-ChildItem $liveWs -Filter 'mehnga-*.json').Count
        if ($got -lt $mehnga.Count) { Fail "Only $got Mehnga files are in $liveWs after copying." }
        $script:done.wordsync = $true
        Say "    $got Mehnga timing files are now in the live wordsync folder."
    }

    # ---------------- 5. Restart the live backend (and swap the web build) ----------------
    Say "5/7 Restarting the live backend on port $apiPort ..."
    $listener = @(Get-NetTCPConnection -LocalPort $apiPort -State Listen -ErrorAction SilentlyContinue)
    foreach ($l in $listener) {
        $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($l.OwningProcess)"
        if ($p.Name -ne 'node.exe' -or $p.CommandLine -notmatch 'server\.js') {
            Fail "Port $apiPort is used by something that is not the Sangat Saathi backend ($($p.Name)). Not touching it."
        }
        Say "    Stopping the old backend (process $($p.ProcessId)); it is the one on port $apiPort and no other."
        Stop-Process -Id $p.ProcessId
        $script:done.backendStopped = $true
    }
    for ($i = 0; $i -lt 15 -and (Get-NetTCPConnection -LocalPort $apiPort -State Listen -ErrorAction SilentlyContinue); $i++) { Start-Sleep 1 }
    if (Get-NetTCPConnection -LocalPort $apiPort -State Listen -ErrorAction SilentlyContinue) { Fail "Port $apiPort is still busy." }

    # swap the web build in (serve.js reads the folder on every request, so it needs no restart)
    Rename-Item $webLive (Split-Path $webOld -Leaf)
    Rename-Item $webNew 'web-dist'
    $script:done.webSwap = $true

    $env:DATA_DIR = $data
    $env:PORT = "$apiPort"
    $env:SEHAJ_AUDIO_DIR = $sehajDir
    $env:TRUST_PROXY = '1'        # it is reached through the Cloudflare tunnel
    $node = (Get-Command node).Source
    $proc = Start-Process $node -ArgumentList 'server.js' -WorkingDirectory "$release\backend" -WindowStyle Hidden `
        -RedirectStandardOutput "$work\data\backend.log" -RedirectStandardError "$work\data\backend.err.log" -PassThru
    $script:done.backendStarted = $true
    Set-Content "$work\data\backend.pid" $proc.Id
    if (-not (Get-NetTCPConnection -LocalPort $webPort -State Listen -ErrorAction SilentlyContinue)) {
        Start-Process $node -ArgumentList "`"$serveJs`"","`"$webLive`"","$webPort" -WindowStyle Hidden | Out-Null
    }

    # ---------------- 6. Check that it answers ----------------
    Say '6/7 Checking that the live app answers...'
    $ok = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep 2
        if ($proc.HasExited) { Fail "The backend closed straight away. See $work\data\backend.err.log" }
        try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 "http://localhost:$apiPort/api/content"; if ($r.StatusCode -eq 200) { $ok = $true; break } } catch { }
    }
    if (-not $ok) { Fail "http://localhost:$apiPort/api/content did not answer in 60 seconds." }
    $checks = @("http://localhost:$apiPort/admin", "http://localhost:$apiPort/api/config", "http://localhost:$webPort/")
    if (-not $SkipWordsync) { $checks += "http://localhost:$apiPort/api/library/track/mehnga-002/words" }
    foreach ($u in $checks) {
        try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 20 $u; Say "    OK $($r.StatusCode) $u" }
        catch { Fail "Check failed: $u ($($_.Exception.Message))" }
    }
    try {
        $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 30 -Method Head "http://localhost:$apiPort/api/sehaj/audio/SGGS%20Ang-0001-0013.mp3"
        Say "    OK $($r.StatusCode) Sehaj Paath audio"
    } catch { Fail "Sehaj Paath audio check failed ($($_.Exception.Message))." }
    $env:ADMIN_PASSWORD = $null   # the backend already has its own copy

    Say "    Live app now runs develop $commit from $release."
    Say '    Then: open the dashboard, sign in, and check the switches in GO-LIVE-README.md.'

    # ---------------- 7. Roll back steps ----------------
    Say '7/7 If anything looks wrong, roll back:'
    Show-Rollback
    Write-Host ''
    Write-Host 'DONE.' -ForegroundColor Green
}
catch {
    Write-Host ''
    Write-Host "STOPPED: $($_.Exception.Message)" -ForegroundColor Red
    if ($script:done.backendStopped -or $script:done.backendStarted -or $script:done.webSwap -or $script:done.wordsync) {
        Write-Host 'The live app was already changed. Roll back with the steps below.' -ForegroundColor Red
    } else {
        Write-Host 'The live app was not changed (only copies were made).' -ForegroundColor Yellow
    }
    Show-Rollback
    exit 1
}
