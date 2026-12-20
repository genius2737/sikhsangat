# Sing Kirtan sample: 3 well-known kirtans that already have karaoke line timing, made fully ready.
# For each one: the ragi's voice is separated, the ragi's notes are measured (tune guide), and a music-only
# backing track (harmonium, tabla and the rest, without the voice) is made. Then both are copied to the app's data.
# Everything stays under L:\Gurbani App Data. No internet, no Claude, no tokens. Windows PowerShell 5.1.
& {
  $ErrorActionPreference = 'Stop'
  $Root = 'L:\Gurbani App Data'
  $Kit = Join-Path $Root 'sing-kit'
  $Prep = Join-Path $Kit 'sing-prep.ps1'
  $Sing = Join-Path $Root 'sing'
  $Report = Join-Path $Sing 'sample-result.txt'
  if (-not (Test-Path $Prep)) { Write-Host "The sing kit is not at $Kit. Run the kit installer first." -ForegroundColor Red; return }
  if (-not (Test-Path (Join-Path $Sing 'venv\Scripts\python.exe'))) { Write-Host 'The sing kit is not set up yet. Running setup first.' -ForegroundColor Yellow; & $Prep -Action setup }

  # The app data folders on L: (the timing files are in the first one; the tune and music files go to every one).
  $Data = @()
  foreach ($d in @('sangat-saathi-work\data\backend', 'preview-1207\data', 'preview\data', 'data')) {
    $p = Join-Path $Root $d
    if ((Test-Path (Join-Path $p 'wordsync')) -or (Test-Path (Join-Path $p 'library.json'))) { $Data += $p }
  }
  if (-not $Data.Count) { Write-Host "No app data folder found under $Root." -ForegroundColor Red; return }
  $Timings = $null
  foreach ($p in $Data) { if (Test-Path (Join-Path $p 'wordsync')) { $Timings = Join-Path $p 'wordsync'; $Main = $p; break } }
  if (-not $Timings) { Write-Host 'No karaoke timing folder (wordsync) found.' -ForegroundColor Red; return }
  Write-Host "Timing files: $Timings"

  # Titles of the Library tracks, to find the well-known shabads.
  $titles = @{}
  foreach ($p in $Data) {
    $lf = Join-Path $p 'library.json'
    if (Test-Path $lf) {
      try { foreach ($t in (Get-Content $lf -Raw -Encoding UTF8 | ConvertFrom-Json).tracks) { if (-not $titles.ContainsKey($t.id)) { $titles[$t.id] = "$($t.title) - $($t.artist)" } } } catch {}
    }
  }
  $removed = @{}
  foreach ($p in $Data) {
    $rf = Join-Path $p 'kirtan-removed.json'
    if (Test-Path $rf) { try { $j = Get-Content $rf -Raw | ConvertFrom-Json; foreach ($r in @($j.removed)) { if ($r.id -like 'library:*') { $removed[$r.id.Substring(8)] = 1 } }; foreach ($g in @($j.gone)) { if ($g -like 'library:*') { $removed[$g.Substring(8)] = 1 } } } catch {} }
  }

  # Well-known shabads, by the words of their title (spaces and case ignored).
  $famous = @('tativaonalagai', 'dehshiva', 'mitarpyare', 'mitrpyare', 'sodartera', 'wahowaho', 'thirgharbais', 'aisilaal', 'meramanloche', 'meramanlochai',
    'koiboleram', 'jomangeh', 'meremanpardesi', 'satnamwaheguru', 'tuthakur', 'toothakur', 'karkirpa', 'hamraibhai', 'harjionimaniya', 'baisakhi',
    'charankamal', 'gurudev', 'maajhkirtan', 'ikoankar', 'dhanndhann', 'sachikeerat', 'mohiantarpiaas', 'kitthaai', 'tisbinghadee', 'aape sach')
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
    foreach ($w in $famous) { if ($key.Contains(($w -replace ' ', ''))) { $score = 10; break } }
    if ($j.grade -eq 'A') { $score += 2 } else { $score += 1 }
    if ($f.BaseName -eq '000cd0c038c5') { $score += 1 } # already measured once on this PC: voiced 0.93
    $cands += [pscustomobject]@{ Id = $f.BaseName; Grade = $j.grade; Score = $score; Name = $name; Key = ($key -replace '(.{18}).*', '$1') }
  }
  if (-not $cands.Count) { Write-Host 'No kirtan with karaoke timing and its audio was found.' -ForegroundColor Red; return }
  $pick = @(); $seen = @{}
  foreach ($c in ($cands | Sort-Object -Property @{ Expression = 'Score'; Descending = $true }, @{ Expression = 'Id'; Descending = $false })) {
    if ($seen.ContainsKey($c.Key)) { continue } # the same shabad twice: one is enough for the sample
    $seen[$c.Key] = 1; $pick += $c
    if ($pick.Count -ge 3) { break }
  }
  Write-Host ''
  Write-Host 'The 3 kirtans for the sample:' -ForegroundColor Cyan
  $pick | ForEach-Object { Write-Host ("  {0}  grade {1}  {2}" -f $_.Id, $_.Grade, $_.Name) }
  Write-Host ''
  Write-Host 'Working on them now: about 7 to 15 minutes a kirtan on this PC. Keep this window open.' -ForegroundColor Yellow

  & $Prep -Action run -DataDir $Main -TimingDir $Timings -Ids ($pick | ForEach-Object { $_.Id }) -Backing

  # Copy the tune guides and the music-only tracks to every app data folder.
  $pitchOut = Join-Path $Sing 'out\pitch'; $backOut = Join-Path $Sing 'out\backing'
  $lines = @("Sing Kirtan sample, $(Get-Date -Format 's')")
  foreach ($c in $pick) {
    $pf = Join-Path $pitchOut "$($c.Id).json"; $bf = Join-Path $backOut "$($c.Id).m4a"
    $usable = 'no'; $voiced = ''
    if (Test-Path $pf) { try { $j = Get-Content $pf -Raw | ConvertFrom-Json; $usable = $j.deployable; $voiced = $j.voiced_in_lines } catch {} }
    foreach ($p in $Data) {
      if ($usable -eq 'yes') { New-Item -ItemType Directory -Force -Path (Join-Path $p 'singpitch') | Out-Null; Copy-Item -Force $pf (Join-Path $p 'singpitch') }
      if (Test-Path $bf) { New-Item -ItemType Directory -Force -Path (Join-Path $p 'singbacking') | Out-Null; Copy-Item -Force $bf (Join-Path $p 'singbacking') }
    }
    $lines += ("{0} | {1} | tune guide usable: {2} (voiced {3}) | music only: {4}" -f $c.Id, $c.Name, $usable, $voiced, $(if (Test-Path $bf) { 'yes' } else { 'no' }))
  }
  $lines += "Copied to: $($Data -join '; ')"
  Set-Content -Path $Report -Value $lines -Encoding UTF8
  Write-Host ''
  Write-Host 'Done. Result:' -ForegroundColor Green
  $lines | ForEach-Object { Write-Host "  $_" }
  Write-Host "This result is also saved in $Report"

}
