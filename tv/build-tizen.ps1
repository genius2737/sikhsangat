# Builds the Samsung Tizen TV package (.wgt) of the TV app.
#
#   powershell -ExecutionPolicy Bypass -File tv\build-tizen.ps1 [-Api https://your-backend] [-Version 1.0.1] [-CertProfile SangatSaathi] [-Tizen C:\tizen-studio\tools\ide\bin\tizen.bat]
#
# Samsung TVs only install SIGNED packages. Signing needs Tizen Studio (with its TV extensions) and a Samsung
# certificate profile made in its Certificate Manager (steps in docs/TV.md). With the Tizen CLI and a profile, this
# script makes a signed tv\dist\SangatSaathiTV.wgt. Without them it makes tv\dist\SangatSaathiTV-unsigned.wgt (the
# same files, zipped) and says what is missing; that file cannot be installed until it is signed.
param([string]$Api = '', [string]$Version = '', [string]$CertProfile = 'SangatSaathi', [string]$Tizen = '')
$ErrorActionPreference = 'Stop'
$tv = $PSScriptRoot
$meta = Get-Content (Join-Path $tv 'tv.json') -Raw | ConvertFrom-Json
if (-not $Version) { $Version = $meta.version }

# 1. A clean copy of the app with its build settings
$stage = Join-Path $tv 'build\tizen'
$copyArgs = @((Join-Path $tv 'scripts\copy-app.js'), $stage, '--version', $Version)
if ($Api) { $copyArgs += @('--api', $Api) }
& node @copyArgs
if ($LASTEXITCODE -ne 0) { throw 'Copying the app failed' }

# 2. config.xml: the app id, the remote keys (tv.inputdevice) and keeping the screen on during a session (power).
#    access origin="*" lets the app reach the backend address, which can change.
$config = @"
<?xml version="1.0" encoding="UTF-8"?>
<widget xmlns="http://www.w3.org/ns/widgets" xmlns:tizen="http://tizen.org/ns/widgets" id="https://sangatsaathi.org/tv" version="$Version" viewmodes="maximized">
  <tizen:application id="$($meta.tizenAppId)" package="$($meta.tizenPackage)" required_version="3.0"/>
  <tizen:profile name="tv-samsung"/>
  <content src="index.html"/>
  <icon src="icon-512.png"/>
  <name>$($meta.title)</name>
  <author>$($meta.vendor)</author>
  <feature name="http://tizen.org/feature/screen.size.all"/>
  <access origin="*" subdomains="true"/>
  <tizen:privilege name="http://tizen.org/privilege/tv.inputdevice"/>
  <tizen:privilege name="http://tizen.org/privilege/power"/>
  <tizen:privilege name="http://tizen.org/privilege/internet"/>
  <tizen:setting screen-orientation="landscape" context-menu="disable" background-support="disable" encryption="disable" install-location="auto" hwkey-event="enable"/>
</widget>
"@
[IO.File]::WriteAllText((Join-Path $stage 'config.xml'), $config, (New-Object Text.UTF8Encoding($false)))

$dist = Join-Path $tv 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null

# 3. Package: signed with the Tizen CLI when it is there, otherwise an unsigned zip
if (-not $Tizen) {
  $cmd = Get-Command tizen -ErrorAction SilentlyContinue
  if ($cmd) { $Tizen = $cmd.Source }
  elseif (Test-Path 'C:\tizen-studio\tools\ide\bin\tizen.bat') { $Tizen = 'C:\tizen-studio\tools\ide\bin\tizen.bat' }
}
if ($Tizen -and (Test-Path $Tizen)) {
  & $Tizen package -t wgt -s $CertProfile -- $stage
  if ($LASTEXITCODE -ne 0) { throw "tizen package failed. Is there a certificate profile called '$CertProfile' (Tizen Studio > Tools > Certificate Manager)?" }
  $wgt = Get-ChildItem $stage -Filter '*.wgt' | Select-Object -First 1
  $out = Join-Path $dist 'SangatSaathiTV.wgt'
  Move-Item $wgt.FullName $out -Force
  Write-Host "Built and signed $out"
  Write-Host "Install on a TV in Developer Mode: $Tizen install -n $out -t <device name from 'sdb devices'>  (docs/TV.md)"
} else {
  $zip = Join-Path $dist 'SangatSaathiTV-unsigned.zip'
  $out = Join-Path $dist 'SangatSaathiTV-unsigned.wgt'
  Remove-Item $zip, $out -ErrorAction SilentlyContinue
  Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip
  Move-Item $zip $out
  Write-Host "Built $out (NOT signed)."
  Write-Host 'Samsung TVs only install signed packages. To sign: install Tizen Studio with the TV extensions, make a Samsung'
  Write-Host "certificate profile called '$CertProfile' in its Certificate Manager (with your Samsung account and the TV's DUID),"
  Write-Host 'then run this script again. Step by step: docs/TV.md, "Samsung TVs (Tizen)".'
}
