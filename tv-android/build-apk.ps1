# Builds a debug-signed APK of the Android TV app, for installing with adb (sideloading). Not for Google Play
# (use build-aab.ps1 for that).
#
#   powershell -ExecutionPolicy Bypass -File tv-android\build-apk.ps1 [-Api https://your-backend] [-Version 1.0.1]
#                                                                      [-TvIp 192.168.1.30] [-SkipLint]
#
# -Api       the Sangat Saathi backend for TV code lists ('' = built-in lists only). Debug builds also accept http://
#            on the home network, for testing.
# -TvIp      also connect to that Google TV / Android TV with adb and install the APK (see docs/TV-ANDROID.md).
# -SkipLint  skip Android lint (faster).
# -Root      where setup-android-tools.ps1 put the tools (default D:\Claude\android, or SS_ANDROID_ROOT).
# Output: tv-android\dist\sangat-saathi-tv-<version>-debug.apk
param([string]$Api = '', [string]$Version = '', [string]$TvIp = '', [switch]$SkipLint, [string]$Root = '')
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools.ps1')
$t = Get-AndroidTools $Root
Assert-AndroidTools $t

& (Join-Path $PSScriptRoot 'sync-web.ps1') -Api $Api -Version $Version

$tasks = @(':app:assembleDebug')
if (-not $SkipLint) { $tasks += ':app:lintDebug' }
if ($Version) { $tasks += "-PssVersion=$Version" }
Invoke-Gradle $t $tasks

$apk = Get-ChildItem (Join-Path $PSScriptRoot 'app\build\outputs\apk\debug') -Filter '*.apk' | Select-Object -First 1
if (-not $apk) { throw 'No APK was built' }
$name = (& $t.Aapt dump badging $apk.FullName | Select-String "versionName='([^']*)'").Matches[0].Groups[1].Value
$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$out = Join-Path $dist "sangat-saathi-tv-$name-debug.apk"
Copy-Item $apk.FullName $out -Force
Write-Host ''
Write-Host "Built $out"
if (-not $SkipLint) { Write-Host "Lint report: $(Join-Path $PSScriptRoot 'app\build\reports\lint-results-debug.html')" }

if ($TvIp) {
  $target = if ($TvIp.Contains(':')) { $TvIp } else { "${TvIp}:5555" }
  & $t.Adb connect $target
  if ($LASTEXITCODE -ne 0) { throw "adb could not connect to $target (is USB / network debugging on? see docs/TV-ANDROID.md)" }
  & $t.Adb -s $target install -r $out
  if ($LASTEXITCODE -ne 0) { throw 'adb install failed (accept the debugging prompt on the TV and try again)' }
  Write-Host "Installed on $target. Open it from the TV's Apps row, or: adb -s $target shell am start -n org.sangatsaathi.tv/.MainActivity"
} else {
  Write-Host "Install it with: $($t.Adb) connect <TV address>:5555  then  $($t.Adb) install -r `"$out`""
}
