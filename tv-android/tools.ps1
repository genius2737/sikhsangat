# Shared by the tv-android scripts (dot-sourced): where the Android tools live and how to put them on PATH.
# Nothing here downloads anything; setup-android-tools.ps1 does that.

function Get-AndroidTools([string]$Root = '') {
  if (-not $Root) { $Root = $env:SS_ANDROID_ROOT }
  if (-not $Root) { $Root = if (Test-Path 'D:\') { 'D:\Claude\android' } else { Join-Path $env:LOCALAPPDATA 'sangat-saathi-android' } }
  $Root = [IO.Path]::GetFullPath($Root)
  $sdk = Join-Path $Root 'sdk'
  $buildTools = '36.0.0'
  [pscustomobject]@{
    Root       = $Root
    Downloads  = Join-Path $Root 'downloads'
    JavaHome   = Join-Path $Root 'jdk-17'
    Sdk        = $sdk
    GradleHome = Join-Path $Root 'gradle-home'
    KeyDir     = Join-Path $Root 'release-key'
    Platform   = '36'
    BuildTools = $buildTools
    SdkManager = Join-Path $sdk 'cmdline-tools\latest\bin\sdkmanager.bat'
    Adb        = Join-Path $sdk 'platform-tools\adb.exe'
    Aapt       = Join-Path $sdk "build-tools\$buildTools\aapt.exe"
    ApkSigner  = Join-Path $sdk "build-tools\$buildTools\apksigner.bat"
    Keytool    = Join-Path $Root 'jdk-17\bin\keytool.exe'
  }
}

# Sets JAVA_HOME, ANDROID_HOME and GRADLE_USER_HOME for this PowerShell process only (nothing is saved to the system).
function Use-AndroidTools($t) {
  $env:JAVA_HOME = $t.JavaHome
  $env:ANDROID_HOME = $t.Sdk
  $env:ANDROID_SDK_ROOT = $t.Sdk
  $env:GRADLE_USER_HOME = $t.GradleHome
  $env:Path = (Join-Path $t.JavaHome 'bin') + ';' + (Join-Path $t.Sdk 'platform-tools') + ';' + $env:Path
}

function Assert-AndroidTools($t) {
  foreach ($p in @((Join-Path $t.JavaHome 'bin\java.exe'), $t.SdkManager, $t.Aapt)) {
    if (-not (Test-Path $p)) { throw "Android tools not found ($p). Run first: powershell -ExecutionPolicy Bypass -File tv-android\setup-android-tools.ps1" }
  }
  Use-AndroidTools $t
}

# Runs the Gradle wrapper in tv-android with the tools on PATH. local.properties (gitignored) tells Gradle where the SDK is.
function Invoke-Gradle($t, [string[]]$GradleArgs) {
  $dir = $PSScriptRoot
  [IO.File]::WriteAllText((Join-Path $dir 'local.properties'), 'sdk.dir=' + (($t.Sdk -replace '\\', '/') -replace ':', '\:') + "`n")
  Push-Location $dir
  try {
    & (Join-Path $dir 'gradlew.bat') --no-daemon @GradleArgs
    if ($LASTEXITCODE -ne 0) { throw "Gradle failed: $($GradleArgs -join ' ')" }
  } finally { Pop-Location }
}
