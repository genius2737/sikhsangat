# Builds the release Android App Bundle (.aab) of the Android TV app for Google Play, signed with your UPLOAD KEY.
#
#   powershell -ExecutionPolicy Bypass -File tv-android\build-aab.ps1 -Api https://your-backend [-Version 1.0.1]
#                                                                     [-VersionCode 10001] [-KeyDir D:\keys\sangat-saathi-tv]
#
# -Api          the Sangat Saathi backend for TV code lists (https only; '' = built-in lists only).
# -Version      x.y.z (default: tv/tv.json). -VersionCode: a whole number that must be higher for every upload to
#               Play (default: worked out from the version, 1.2.3 -> 10203).
# -KeyDir       where the upload key is kept (default D:\Claude\android\release-key). Never inside the repo.
# -SkipLint     skip the full lint run (Gradle still runs its release checks).
# -Root         where setup-android-tools.ps1 put the tools (default D:\Claude\android, or SS_ANDROID_ROOT).
#
# The first time, this script makes the upload key in -KeyDir:
#   sangat-saathi-tv-upload.jks        the keystore (PKCS12, RSA 4096, valid about 27 years)
#   upload-key-password.txt            its strong random password
#   keystore.properties                what Gradle reads to sign (points at the two above)
# BACK UP THAT FOLDER (all three files) somewhere safe and offline, for example an encrypted USB stick and a password
# manager. With Play App Signing, Google keeps the real app signing key and this is only the upload key, so a lost
# upload key can be reset through Play Console support, but that takes days. Never commit, email or share it.
# Output: tv-android\dist\sangat-saathi-tv-<version>-release.aab
param([string]$Api = '', [string]$Version = '', [int]$VersionCode = 0, [string]$KeyDir = '', [switch]$SkipLint, [string]$Root = '')
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools.ps1')
$t = Get-AndroidTools $Root
Assert-AndroidTools $t
$repo = Split-Path $PSScriptRoot -Parent

if ($Api -and $Api.Trim() -notmatch '^https://') { throw 'A release build talks to its backend over https only (got ' + $Api + ').' }
if (-not $KeyDir) { $KeyDir = $t.KeyDir }
$KeyDir = [IO.Path]::GetFullPath($KeyDir)
if (($KeyDir + '\').StartsWith($repo + '\', [StringComparison]::OrdinalIgnoreCase)) { throw "The key folder must be outside the repo (got $KeyDir)." }

# 1. The upload key (made once)
$jks = Join-Path $KeyDir 'sangat-saathi-tv-upload.jks'
$pwFile = Join-Path $KeyDir 'upload-key-password.txt'
$props = Join-Path $KeyDir 'keystore.properties'
$alias = 'upload'
if (-not (Test-Path $jks)) {
  New-Item -ItemType Directory -Force $KeyDir | Out-Null
  # Only this Windows user may open the folder.
  & icacls $KeyDir /inheritance:r /grant:r "$($env:USERNAME):(OI)(CI)F" | Out-Null
  $bytes = New-Object byte[] 32
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $rng.Dispose()
  $pw = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')  # 256 random bits
  $ascii = New-Object Text.UTF8Encoding($false)
  [IO.File]::WriteAllText($pwFile, $pw, $ascii)
  Write-Host "Making the upload key in $KeyDir"
  # The password is read from the file, so it never appears on a command line.
  & $t.Keytool -genkeypair -keystore $jks -storetype PKCS12 -alias $alias -keyalg RSA -keysize 4096 -validity 10000 `
    -dname 'CN=Sangat Saathi TV upload key, O=Sangat Saathi' -storepass:file $pwFile -keypass:file $pwFile
  if ($LASTEXITCODE -ne 0) { throw 'keytool could not make the upload key' }
  $fwd = { param($p) ($p -replace '\\', '/') -replace ':', '\:' }
  $content = "# Read by tv-android\app\build.gradle (-PssKeystoreProps). Keep this folder private and backed up.`n" +
    "storeFile=$(& $fwd $jks)`nstorePassword=$pw`nkeyAlias=$alias`nkeyPassword=$pw`n"
  [IO.File]::WriteAllText($props, $content, $ascii)
  Write-Host ''
  Write-Host '=====================================================================================' -ForegroundColor Yellow
  Write-Host " NEW UPLOAD KEY MADE. BACK UP THIS WHOLE FOLDER NOW (keystore + password + properties):" -ForegroundColor Yellow
  Write-Host "   $KeyDir" -ForegroundColor Yellow
  Write-Host ' Copy it to an encrypted USB stick (kept offline) and put the password in a password manager.' -ForegroundColor Yellow
  Write-Host ' Never commit, email or share it. Every future update must be signed with this same key.' -ForegroundColor Yellow
  Write-Host '=====================================================================================' -ForegroundColor Yellow
  Write-Host ''
}
if (-not (Test-Path $props)) { throw "Missing $props (it should sit next to the keystore; see the top of this script)." }

# 2. The web app into the assets, then the bundle
& (Join-Path $PSScriptRoot 'sync-web.ps1') -Api $Api -Version $Version
$tasks = @(':app:bundleRelease', "-PssKeystoreProps=$props")
if (-not $SkipLint) { $tasks += ':app:lintRelease' }
if ($Version) { $tasks += "-PssVersion=$Version" }
if ($VersionCode -gt 0) { $tasks += "-PssVersionCode=$VersionCode" }
Invoke-Gradle $t $tasks

$aab = Join-Path $PSScriptRoot 'app\build\outputs\bundle\release\app-release.aab'
if (-not (Test-Path $aab)) { throw "Expected $aab" }
& (Join-Path $t.JavaHome 'bin\jarsigner.exe') -verify $aab | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'The bundle is not signed correctly' }
$meta = Get-Content (Join-Path $repo 'tv\tv.json') -Raw | ConvertFrom-Json
$v = if ($Version) { $Version } else { $meta.version }
$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$out = Join-Path $dist "sangat-saathi-tv-$v-release.aab"
Copy-Item $aab $out -Force

Write-Host ''
Write-Host "Built and signed $out"
Write-Host 'Upload key certificate (Play Console shows this as the upload key; check it matches):'
& $t.Keytool -list -keystore $jks -alias $alias -storepass:file $pwFile | Select-String 'SHA-256|SHA256'
Write-Host 'Next: upload it in Play Console (Testing > Closed testing, or Production). See docs/TV-ANDROID.md.'
