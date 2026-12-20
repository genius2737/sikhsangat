# Sing Kirtan sample: 3 well-known kirtans that already have karaoke line timing, made fully ready.
# For each one: the ragi's voice is separated, the ragi's notes are measured (tune guide), and a music-only
# backing track (harmonium, tabla and the rest, without the voice) is made. Then both are copied to the app's data.
# It tries the next candidate when one does not come out usable, until 3 are ready (at most 8 tries).
# Everything stays under L:\Gurbani App Data. No internet, no Claude, no tokens. Windows PowerShell 5.1.
& {
  $ErrorActionPreference = 'Stop'
  try { Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force } catch {}
  $Root = 'L:\Gurbani App Data'
  $Kit = Join-Path $Root 'sing-kit'
  $Prep = Join-Path $Kit 'sing-prep.ps1'
  $Sing = Join-Path $Root 'sing'
  $Report = Join-Path $Sing 'sample-result.txt'
  if (-not (Test-Path $Prep)) { Write-Host "The sing kit is not at $Kit. Run the kit installer first." -ForegroundColor Red; return }
  Get-ChildItem -Path $Kit -File | Unblock-File
  if (-not (Test-Path (Join-Path $Sing 'venv\Scripts\python.exe'))) {
    Write-Host 'The sing kit is not set up yet. Running setup first.' -ForegroundColor Yellow
    $global:LASTEXITCODE = 0
    & $Prep -Action setup
    if ($LASTEXITCODE -ne 0) { Write-Host 'Setup stopped (see the lines above). Nothing was made.' -ForegroundColor Red; return }
  }

  # The app data folders on L: (the timing files are in the first one found; the new files go to every one).
  $Data = @()
  foreach ($d in @('sangat-saathi-work\data\backend', 'preview-1207\data', 'preview\data', 'data')) {
    $p = Join-Path $Root $d
    if ((Test-Path (Join-Path $p 'wordsync')) -or (Test-Path (Join-Path $p 'library.json'))) { $Data += $p }
  }
  if (-not $Data.Count) { Write-Host "No app data folder found under $Root." -ForegroundColor Red; return }
  $Timings = $null; $Main = $null
  foreach ($p in $Data) { if (Test-Path (Join-Path $p 'wordsync')) { $Timings = Join-Path $p 'wordsync'; $Main = $p; break } }
  if (-not $Timings) { Write-Host 'No karaoke timing folder (wordsync) found.' -ForegroundColor Red; return }
  Write-Host "Timing files: $Timings"

  # Titles of the Library tracks, to find the well-known shabads.
  $titles = @{}
  foreach ($p in $Data) {
    $lf = Join-Path $p 'library.json'
    if (Test-Path $lf) {
      try { foreach ($t in (Get-Content $lf -Raw -Encoding UTF8 | ConvertFrom-Json).tracks) { if (-not $titles.ContainsKey($t.id)) { $titles[$t.id] = "$($t.title) - $($t.artist)" } } }
      catch { Write-Host "Could not read $lf, so titles are not known from it." -ForegroundColor Yellow }
    }
  }
  if (-not $titles.Count) { Write-Host 'No track titles could be read: the picks go by timing grade only.' -ForegroundColor Yellow }
  $removed = @{}
  foreach ($p in $Data) {
    $rf = Join-Path $p 'kirtan-removed.json'
    if (Test-Path $rf) { try { $j = Get-Content $rf -Raw | ConvertFrom-Json; foreach ($r in @($j.removed)) { if ($r.id -like 'library:*') { $removed[$r.id.Substring(8)] = 1 } }; foreach ($g in @($j.gone)) { if ($g -like 'library:*') { $removed[$g.Substring(8)] = 1 } } } catch {} }
  }

  # Well-known shabads, by the words of their title (spaces and case ignored).
  $famous = @('tativaonalagai', 'dehshiva', 'mitarpyare', 'mitrpyare', 'sodartera', 'wahowaho', 'thirgharbais', 'aisilaal', 'meramanloche', 'meramanlochai',
    'koiboleram', 'jomangeh', 'meremanpardesi', 'satnamwaheguru', 'tuthakur', 'toothakur', 'karkirpa', 'harjionimaniya', 'charankamal', 'ikoankar',
    'dhanndhann', 'mohiantarpiaas', 'tisbinghadee', 'aapesach', 'jagatjalanda', 'gurugurugurukar', 'vaddavadbhagi', 'bisargayi')
  $cands = @()
  foreach ($f in (Get-ChildItem -Path $Timings -Filter '*.json' -File)) {
    if (-not (Select-String -Path $f.FullName -Pattern '"kind"\s*:\s*"kirtan"' -Quiet)) { continue }
    try { $j = Get-Content $f.FullName -Raw -Encoding UTF8 | ConvertFrom-Json } catch { continue }
    if (($j.grade -ne 'A') -and ($j.grade -ne 'B')) { continue }
    if ($j.deployable -ne 'yes') { continue }
    if ($removed.ContainsKey($f.BaseName)) { continue }
    if (-not (Test-Path (Join-Path $Root "audio-library\files\$($f.BaseName).mp3"))) { continue }
    $name = $titles[$f.BaseName]
    if (-not $name) { $name = $f.BaseName }
    $key = ($name -replace '[^A-Za-z]', '').ToLower()
    $score = 0
    foreach ($w in $famous) { if ($key.Contains($w)) { $score = 10; break } }
    if ($j.grade -eq 'A') { $score += 2 } else { $score += 1 }
    if ($f.BaseName -eq '000cd0c038c5') { $score += 1 } # measured once on this PC already: voiced 0.93
    $short = $key; if ($short.Length -gt 18) { $short = $short.Substring(0, 18) }
    $cands += [pscustomobject]@{ Id = $f.BaseName; Grade = $j.grade; Score = $score; Name = $name; Key = $short }
  }
  if (-not $cands.Count) { Write-Host 'No kirtan with karaoke timing and its audio was found.' -ForegroundColor Red; return }
  $order = @(); $seen = @{}
  foreach ($c in ($cands | Sort-Object -Property @{ Expression = 'Score'; Descending = $true }, @{ Expression = 'Id'; Descending = $false })) {
    if ($seen.ContainsKey($c.Key)) { continue } # the same shabad twice: one is enough for the sample
    $seen[$c.Key] = 1; $order += $c
  }
  Write-Host ''
  Write-Host 'Candidates, best first (the first 3 that come out usable are kept):' -ForegroundColor Cyan
  $order | Select-Object -First 8 | ForEach-Object { Write-Host ("  {0}  grade {1}  {2}" -f $_.Id, $_.Grade, $_.Name) }
  Write-Host ''
  Write-Host 'Working now: about 7 to 15 minutes a kirtan on this PC. Keep this window open.' -ForegroundColor Yellow

  $pitchOut = Join-Path $Sing 'out\pitch'; $backOut = Join-Path $Sing 'out\backing'
  $ready = @(); $lines = @("Sing Kirtan sample, $(Get-Date -Format 's')"); $tries = 0
  foreach ($c in $order) {
    if (($ready.Count -ge 3) -or ($tries -ge 8)) { break }
    $tries++
    Write-Host ''
    Write-Host ("[{0}] {1}  {2}" -f $tries, $c.Id, $c.Name) -ForegroundColor Cyan
    $global:LASTEXITCODE = 0
    & $Prep -Action run -DataDir $Main -TimingDir $Timings -Ids @($c.Id) -Backing
    if ($LASTEXITCODE -ne 0) { Write-Host 'The prep stopped (see the lines above, for example a run already going). Nothing more is tried.' -ForegroundColor Red; break }
    $pf = Join-Path $pitchOut "$($c.Id).json"; $bf = Join-Path $backOut "$($c.Id).m4a"
    $usable = 'no'; $voiced = ''
    if (Test-Path $pf) { try { $j = Get-Content $pf -Raw | ConvertFrom-Json; $usable = $j.deployable; $voiced = $j.voiced_in_lines } catch {} }
    $music = Test-Path $bf
    if (($usable -eq 'yes') -and $music) {
      foreach ($p in $Data) {
        New-Item -ItemType Directory -Force -Path (Join-Path $p 'singpitch'), (Join-Path $p 'singbacking') | Out-Null
        Copy-Item -Force $pf (Join-Path $p 'singpitch')
        Copy-Item -Force $bf (Join-Path $p 'singbacking')
      }
      $ready += $c
      $lines += ("READY  {0} | {1} | tune guide voiced {2} | music only yes" -f $c.Id, $c.Name, $voiced)
      Write-Host '  ready: tune guide and music only copied to the app' -ForegroundColor Green
    } else {
      $lines += ("SKIPPED {0} | {1} | tune guide usable: {2} (voiced {3}) | music only: {4}" -f $c.Id, $c.Name, $usable, $voiced, $(if ($music) { 'yes' } else { 'no' }))
      Write-Host '  not usable (too little clear singing found, or no music-only track): trying the next one' -ForegroundColor Yellow
    }
  }
  $lines += "Ready: $($ready.Count) of 3. Copied to: $($Data -join '; ')"
  Set-Content -Path $Report -Value $lines -Encoding UTF8
  Write-Host ''
  if ($ready.Count -ge 1) { Write-Host 'Done. Result:' -ForegroundColor Green } else { Write-Host 'No kirtan came out ready. Result:' -ForegroundColor Red }
  $lines | ForEach-Object { Write-Host "  $_" }
  Write-Host "This result is also saved in $Report"
}
