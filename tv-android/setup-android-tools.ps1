# Installs what is needed to build the Android TV app, for this Windows user only (no admin rights), outside the repo:
#   - a portable JDK 17 (Eclipse Temurin, zip)
#   - the Android command-line tools, then with sdkmanager: platform-tools (adb), the Android platform and build-tools
#   - the Android SDK licences (accepted)
# Gradle itself is fetched by the Gradle wrapper (tv-android\gradlew.bat) on the first build, into the same folder.
#
#   powershell -ExecutionPolicy Bypass -File tv-android\setup-android-tools.ps1 [-Root D:\Claude\android]
#
# -Root  where the tools go (default D:\Claude\android, or C:\Users\<you>\AppData\Local\sangat-saathi-android when
#        there is no D: drive). The other scripts find the tools here too: pass the same -Root, or set
#        SS_ANDROID_ROOT. Running it again is safe: anything already installed is kept.
# Nothing here is ever written into the repo.
param([string]$Root = '')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'  # Invoke-WebRequest is very slow on Windows PowerShell with the progress bar
. (Join-Path $PSScriptRoot 'tools.ps1')
$t = Get-AndroidTools $Root
$repo = Split-Path $PSScriptRoot -Parent
if (($t.Root + '\').StartsWith($repo + '\', [StringComparison]::OrdinalIgnoreCase)) { throw "The tools must go outside the repo (got $($t.Root))." }

# Pinned downloads, checked against these SHA-256 / SHA-1 sums before use.
$jdkUrl = 'https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.21%2B9/OpenJDK17U-jdk_x64_windows_hotspot_17.0.21_9.zip'
$jdkSha256 = '98518ecf554465057ee5509462631deeee374bc368c12a411d225cd29381f84b'
$cmdUrl = 'https://dl.google.com/android/repository/commandlinetools-win-16111833_latest.zip'
$cmdSha1 = '57d04f2d75eb8e8fffc5000a987e5de4b5a63e9d'
$packages = @('platform-tools', "platforms;android-$($t.Platform)", "build-tools;$($t.BuildTools)")

New-Item -ItemType Directory -Force $t.Root, $t.Downloads | Out-Null

function Get-Checked([string]$url, [string]$file, [string]$algo, [string]$sum) {
  $path = Join-Path $t.Downloads $file
  if (-not (Test-Path $path) -or (Get-FileHash $path -Algorithm $algo).Hash -ne $sum.ToUpper()) {
    Write-Host "Downloading $url"
    Invoke-WebRequest -Uri $url -OutFile "$path.part" -UseBasicParsing
    Move-Item -Force "$path.part" $path
  }
  $got = (Get-FileHash $path -Algorithm $algo).Hash
  if ($got -ne $sum.ToUpper()) { Remove-Item $path; throw "Checksum mismatch for $file ($algo $got)" }
  return $path
}

# 1. JDK 17
if (-not (Test-Path (Join-Path $t.JavaHome 'bin\java.exe'))) {
  $zip = Get-Checked $jdkUrl 'temurin-jdk17.zip' 'SHA256' $jdkSha256
  $tmp = Join-Path $t.Root 'jdk-unpack'
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
  Write-Host "Unpacking the JDK into $($t.JavaHome)"
  Expand-Archive $zip $tmp
  $inner = Get-ChildItem $tmp -Directory | Select-Object -First 1
  Remove-Item -Recurse -Force $t.JavaHome -ErrorAction SilentlyContinue
  Move-Item $inner.FullName $t.JavaHome
  Remove-Item -Recurse -Force $tmp
}
& (Join-Path $t.JavaHome 'bin\java.exe') -version
if ($LASTEXITCODE -ne 0) { throw 'The JDK does not run' }

# 2. Android command-line tools (sdkmanager expects them in <sdk>\cmdline-tools\latest)
if (-not (Test-Path $t.SdkManager)) {
  $zip = Get-Checked $cmdUrl 'commandlinetools-win.zip' 'SHA1' $cmdSha1
  $tmp = Join-Path $t.Root 'cmdline-unpack'
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
  Expand-Archive $zip $tmp
  $dest = Join-Path $t.Sdk 'cmdline-tools\latest'
  New-Item -ItemType Directory -Force (Split-Path $dest -Parent) | Out-Null
  Remove-Item -Recurse -Force $dest -ErrorAction SilentlyContinue
  Move-Item (Join-Path $tmp 'cmdline-tools') $dest
  Remove-Item -Recurse -Force $tmp
}

# 3. Licences, then the SDK packages
Use-AndroidTools $t
Write-Host 'Accepting the Android SDK licences'
$yes = ('y' + [Environment]::NewLine) * 30
$yes | & $t.SdkManager "--sdk_root=$($t.Sdk)" --licenses | Out-Null
Write-Host ("Installing " + ($packages -join ', '))
# A package file, because sdkmanager.bat (cmd.exe) splits 'platforms;android-36' at the semicolon.
$list = Join-Path $t.Downloads 'sdk-packages.txt'
[IO.File]::WriteAllText($list, ($packages -join "`n") + "`n")
$yes | & $t.SdkManager "--sdk_root=$($t.Sdk)" "--package_file=$list"
if ($LASTEXITCODE -ne 0) { throw 'sdkmanager failed' }
foreach ($p in @($t.Adb, $t.Aapt)) { if (-not (Test-Path $p)) { throw "Missing after install: $p" } }

Write-Host ''
Write-Host "Android tools are ready in $($t.Root)"
Write-Host "  JDK:      $($t.JavaHome)"
Write-Host "  SDK:      $($t.Sdk)"
Write-Host "  adb:      $($t.Adb)"
Write-Host "  Gradle:   downloaded by the wrapper into $($t.GradleHome) on the first build"
Write-Host 'Next: powershell -ExecutionPolicy Bypass -File tv-android\build-apk.ps1'
