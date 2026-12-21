# The Sing screen word timings of the 3 sample kirtans onto the preview, then the preview rebuilt and checked.
# Windows PowerShell 5.1; everything stays under L:\Gurbani App Data. The same block is given in the chat to paste.
& {
  $home_ = 'L:\Gurbani App Data'
  if (-not (Test-Path -LiteralPath 'L:\')) { Write-Host 'Drive L: is not available.' -ForegroundColor Red; return }
  $tmp = Join-Path $home_ 'temp\sing-words'; New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  $env:TEMP = $tmp; $env:TMP = $tmp
  $repo = Join-Path $home_ 'sikhsangat-main'
  if (-not (Test-Path -LiteralPath (Join-Path $repo '.git'))) { Write-Host ('Not found: ' + $repo + '. Paste this line back to Claude.') -ForegroundColor Red; return }
  $previewScript = Join-Path $home_ 'update-preview-sikhsangat.ps1'
  if (-not (Test-Path -LiteralPath $previewScript)) { Write-Host ('Not found: ' + $previewScript + '. Paste this line back to Claude.') -ForegroundColor Red; return }

  # 1. The word timings of the 3 sample kirtans, from the merged code on GitHub.
  git -C $repo fetch --quiet origin gurbani-consolidated
  if ($LASTEXITCODE -ne 0) { Write-Host 'Could not fetch the code from GitHub. Check the internet connection and run this again.' -ForegroundColor Red; return }
  Write-Host ('Code: ' + (git -C $repo log -1 --format='%h %s' origin/gurbani-consolidated))
  $zip = Join-Path $tmp 'phrases.zip'
  $out = Join-Path $tmp 'files'
  if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out -Recurse -Force }
  git -C $repo archive --format=zip -o $zip origin/gurbani-consolidated scripts/sing/samples/phrases
  if ($LASTEXITCODE -ne 0) { Write-Host 'The word timings are not in the merged code yet. Paste this line back to Claude.' -ForegroundColor Red; return }
  Expand-Archive -LiteralPath $zip -DestinationPath $out -Force
  Remove-Item -LiteralPath $zip -Force
  $files = @(Get-ChildItem -LiteralPath (Join-Path $out 'scripts\sing\samples\phrases') -Filter '*.json' -File)
  $good = @()
  foreach ($f in $files) {
    try { $j = Get-Content -LiteralPath $f.FullName -Raw -Encoding UTF8 | ConvertFrom-Json } catch { $j = $null }
    if ($j -and $j.kind -eq 'sing-words' -and $j.version -eq 2 -and $j.deployable -eq 'yes') { $good += $f } else { Write-Host ('Not usable, left out: ' + $f.Name) -ForegroundColor Yellow }
  }
  if (-not $good.Count) { Write-Host 'No usable word timings were found. Paste this line back to Claude.' -ForegroundColor Red; return }

  # 2. Into the preview's data folder (and the app's own data folder on L:, if there is one).
  $data = ''
  $m = [regex]::Match([IO.File]::ReadAllText($previewScript), "\[string\]\`$Root\s*=\s*'([^']+)'")
  if ($m.Success -and (Test-Path -LiteralPath (Join-Path $m.Groups[1].Value 'data\config.json'))) { $data = Join-Path $m.Groups[1].Value 'data' }
  if (-not $data) {
    foreach ($d in @((Join-Path $home_ 'preview-1207\data'), (Join-Path $home_ 'preview\data'))) { if (-not $data -and (Test-Path -LiteralPath (Join-Path $d 'config.json'))) { $data = $d } }
  }
  if (-not $data) { Write-Host 'The preview data folder was not found (no config.json in preview-1207\data or preview\data). Paste this line back to Claude.' -ForegroundColor Red; return }
  $targets = @($data)
  $work = Join-Path $home_ 'sangat-saathi-work\data\backend'
  if ((Test-Path -LiteralPath $work) -and ($work -ne $data)) { $targets += $work }
  foreach ($t in $targets) {
    $dest = Join-Path $t 'singwords'
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    foreach ($f in $good) { Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $dest $f.Name) -Force }
    Write-Host ('Copied ' + $good.Count + ' word timing files to ' + $dest)
  }

  # 3. Rebuild and restart the preview with the merged code (15 to 30 minutes; leave this window open).
  Write-Host 'Rebuilding the preview. Leave this window open.' -ForegroundColor Cyan
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $previewScript
  $status = Join-Path $home_ 'preview-update-status.txt'
  $result = if (Test-Path -LiteralPath $status) { (Get-Content -LiteralPath $status -Raw).Trim() } else { 'no status file' }

  # 4. Check that the preview now serves each kirtan's word timings.
  $served = @()
  foreach ($f in $good) {
    $id = $f.BaseName
    try {
      $r = Invoke-RestMethod -Uri ('http://localhost:4001/api/library/track/' + $id + '/singwords') -TimeoutSec 30
      if ($r.kind -eq 'sing-words') { $served += ($id + ' ' + @($r.phrases).Count + ' phrases') } else { $served += ($id + ' not served') }
    } catch { $served += ($id + ' error ' + $_.Exception.Message) }
  }
  Write-Host ('Result: preview ' + $result + ' | word timings: ' + ($served -join '; ')) -ForegroundColor Green
}
