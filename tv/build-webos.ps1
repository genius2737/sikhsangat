# Builds the LG webOS TV package (.ipk) of the TV app.
#
#   powershell -ExecutionPolicy Bypass -File tv\build-webos.ps1 [-Api https://your-backend] [-Version 1.0.1]
#
# -Api      the Sangat Saathi backend address the TV reads its lists from ('' = built-in lists only). It can be changed
#           later without rebuilding (see docs/TV.md).
# -Version  x.y.z (default: tv/tv.json).
# Output: tv\dist\<id>_<version>_all.ipk
#
# The LG webOS CLI (@webos-tools/cli: ares-package, ares-install, ...) is used from PATH if it is installed, otherwise
# it is installed once into %LOCALAPPDATA%\sangat-saathi-tv\webos-cli (not globally, and never into the repo).
param([string]$Api = '', [string]$Version = '')
$ErrorActionPreference = 'Stop'
$tv = $PSScriptRoot
$meta = Get-Content (Join-Path $tv 'tv.json') -Raw | ConvertFrom-Json
if (-not $Version) { $Version = $meta.version }

# 1. The webOS CLI
function Find-Ares([string]$name) {
  $onPath = Get-Command $name -ErrorAction SilentlyContinue
  if ($onPath) { return $onPath.Source }
  $local = Join-Path $env:LOCALAPPDATA "sangat-saathi-tv\webos-cli\node_modules\.bin\$name.cmd"
  if (Test-Path $local) { return $local }
  return $null
}
$ares = Find-Ares 'ares-package'
if (-not $ares) {
  $tools = Join-Path $env:LOCALAPPDATA 'sangat-saathi-tv\webos-cli'
  Write-Host "Installing the LG webOS CLI (@webos-tools/cli) into $tools"
  New-Item -ItemType Directory -Force $tools | Out-Null
  & npm install --prefix $tools --no-audit --no-fund '@webos-tools/cli'
  if ($LASTEXITCODE -ne 0) { throw 'Could not install @webos-tools/cli (is Node.js installed and are you online?)' }
  $ares = Find-Ares 'ares-package'
  if (-not $ares) { throw 'ares-package not found after installing @webos-tools/cli' }
}

# 2. A clean copy of the app with its build settings
$stage = Join-Path $tv 'build\webos'
$copyArgs = @((Join-Path $tv 'scripts\copy-app.js'), $stage, '--version', $Version)
if ($Api) { $copyArgs += @('--api', $Api) }
& node @copyArgs
if ($LASTEXITCODE -ne 0) { throw 'Copying the app failed' }
Remove-Item (Join-Path $stage 'icon-512.png') -ErrorAction SilentlyContinue  # the store icon is not needed inside the .ipk

# 3. appinfo.json (UTF-8 without a BOM; webOS rejects a BOM)
$appinfo = [ordered]@{
  id = $meta.id
  version = $Version
  vendor = $meta.vendor
  type = 'web'
  main = 'index.html'
  title = $meta.title
  icon = 'icon-80.png'
  largeIcon = 'icon-130.png'
  bgColor = '#12303F'
  resolution = '1920x1080'
  disableBackHistoryAPI = $true
  requiredACG = @()  # the app calls no webOS Luna APIs
}
[IO.File]::WriteAllText((Join-Path $stage 'appinfo.json'), ($appinfo | ConvertTo-Json), (New-Object Text.UTF8Encoding($false)))

# 4. Package
$dist = Join-Path $tv 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
& $ares $stage --outdir $dist --no-minify
if ($LASTEXITCODE -ne 0) { throw 'ares-package failed' }
$ipk = Join-Path $dist ("{0}_{1}_all.ipk" -f $meta.id, $Version)
if (-not (Test-Path $ipk)) { throw "Expected $ipk" }
Write-Host ''
Write-Host "Built $ipk"
Write-Host 'Install it on a TV in Developer Mode with: powershell -ExecutionPolicy Bypass -File tv\install-webos.ps1 -TvIp <TV address>'
