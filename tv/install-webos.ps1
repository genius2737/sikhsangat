# Installs the TV app (.ipk) on an LG TV that is in Developer Mode, and starts it.
#
#   powershell -ExecutionPolicy Bypass -File tv\install-webos.ps1 -TvIp 192.168.1.50 [-Name lgtv] [-Ipk path\to.ipk]
#
# Before this, on the TV: install LG's "Developer Mode" app from the LG Content Store, sign in with an LG developer
# account, turn Dev Mode Status ON (the TV restarts), then turn Key Server ON. Note the passphrase it shows.
# The TV and this PC must be on the same network. Details: docs/TV.md.
#
# Without the LG SDK: dev-manager-desktop (https://github.com/webosbrew/dev-manager-desktop, free, open source) can
# add the TV with the same address and passphrase and install the .ipk with a few clicks instead of this script.
param(
  [Parameter(Mandatory = $true)][string]$TvIp,
  [string]$Name = 'lgtv',
  [string]$Ipk = ''
)
$ErrorActionPreference = 'Stop'
$tv = $PSScriptRoot
$meta = Get-Content (Join-Path $tv 'tv.json') -Raw | ConvertFrom-Json
function Find-Ares([string]$name) {
  $onPath = Get-Command $name -ErrorAction SilentlyContinue
  if ($onPath) { return $onPath.Source }
  $local = Join-Path $env:LOCALAPPDATA "sangat-saathi-tv\webos-cli\node_modules\.bin\$name.cmd"
  if (Test-Path $local) { return $local }
  throw "$name not found. Run tv\build-webos.ps1 first (it installs the LG webOS CLI)."
}
if (-not $Ipk) {
  $Ipk = Get-ChildItem (Join-Path $tv 'dist') -Filter '*.ipk' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
  if (-not $Ipk) { throw 'No .ipk in tv\dist. Run tv\build-webos.ps1 first.' }
}
if ($TvIp -notmatch '^[A-Za-z0-9.\-]+$') { throw "Not a TV address: $TvIp" }

$setup = Find-Ares 'ares-setup-device'
$novacom = Find-Ares 'ares-novacom'
$install = Find-Ares 'ares-install'
$launch = Find-Ares 'ares-launch'

# 1. Tell the CLI about the TV (Developer Mode uses port 9922 and the user "prisoner").
$known = (& $setup --list) -join "`n"
$mode = if ($known -match "(?m)^\s*$([regex]::Escape($Name))\b") { '--modify' } else { '--add' }
& $setup $mode $Name --info "host=$TvIp" --info 'port=9922' --info 'username=prisoner'
if ($LASTEXITCODE -ne 0) { throw 'ares-setup-device failed' }

# 2. Fetch the TV's key. This asks for the passphrase shown in the Developer Mode app (Key Server must be ON).
Write-Host 'Type the passphrase shown in the Developer Mode app on the TV when asked.'
& $novacom --device $Name --getkey
if ($LASTEXITCODE -ne 0) { throw 'Could not get the key from the TV. Is Key Server ON in the Developer Mode app?' }

# 3. Install and start
& $install --device $Name $Ipk
if ($LASTEXITCODE -ne 0) { throw 'ares-install failed' }
& $launch --device $Name $meta.id
Write-Host "Installed $Ipk on $Name ($TvIp). Developer Mode apps stop working when the Dev Mode session runs out (about 50 hours); press Extend in the Developer Mode app to keep it."
