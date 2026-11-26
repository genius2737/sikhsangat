# Rebuilds the TV web app (tv/app) and copies it into the Android app's assets (tv-android\app\src\main\assets\tv).
# build-apk.ps1 and build-aab.ps1 run this first; run it alone after changing tv/app if you build from Android Studio.
#
#   powershell -ExecutionPolicy Bypass -File tv-android\sync-web.ps1 [-Api https://your-backend] [-Version 1.0.1]
#
# -Api      the Sangat Saathi backend the TV reads its lists from ('' = built-in lists only). It is also the ONLY
#           address the Android app lets the page reach (see MainActivity), so set it here, at build time.
# -Version  x.y.z (default: tv/tv.json).
# The assets folder is build output (gitignored); tv/app stays the single source of the page.
param([string]$Api = '', [string]$Version = '')
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$assets = Join-Path $PSScriptRoot 'app\src\main\assets'
$out = Join-Path $assets 'tv'

# 1. The TV's built-in lists, from the seed (the same step as npm run tv:lists)
& node (Join-Path $repo 'tv\scripts\make-lists.js')
if ($LASTEXITCODE -ne 0) { throw 'Making the built-in lists failed' }

# 2. A clean copy of the app with its build settings (backend address and version in js/config.js)
$copyArgs = @((Join-Path $repo 'tv\scripts\copy-app.js'), $out)
if ($Version) { $copyArgs += @('--version', $Version) }
if ($Api) { $copyArgs += @('--api', $Api) }
& node @copyArgs
if ($LASTEXITCODE -ne 0) { throw 'Copying the app failed' }
Remove-Item (Join-Path $out 'icon-*.png') -ErrorAction SilentlyContinue  # the TV icons are for webOS/Tizen; Android has its own

# 3. The Android bridge (web/android.js), loaded before the app's own scripts
Copy-Item (Join-Path $PSScriptRoot 'web\android.js') (Join-Path $out 'js\android.js')
$indexPath = Join-Path $out 'index.html'
$index = [IO.File]::ReadAllText($indexPath)
$anchor = '<script src="js/config.'  # js/config.<hash>.js: copy-app.js gives every script a content-hashed name
if (-not $index.Contains($anchor)) { throw "index.html no longer has $anchor; update sync-web.ps1" }
$index = $index.Replace($anchor, '<script src="js/android.js"></script>' + "`n" + $anchor)
$utf8 = New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText($indexPath, $index, $utf8)

# 4. The backend address for the Android side (the network allow-list), the same value as in js/config.js
$clean = $Api.Trim().TrimEnd('/')
[IO.File]::WriteAllText((Join-Path $out 'backend.txt'), $clean + "`n", $utf8)

$files = (Get-ChildItem $out -Recurse -File).Count
Write-Host "Android assets ready: $out ($files files, backend: $(if ($clean) { $clean } else { 'none, built-in lists only' }))"
