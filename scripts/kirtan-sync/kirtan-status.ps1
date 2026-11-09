# usage: powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\kirtan-status.ps1
# Progress of the kirtan batch: done, grades A/B/C, deployable, the track running now, what is left, hours left.
$dir = 'C:\SGGS_Work\wordsync\kirtan'
if (-not (Test-Path "$dir\catalog.csv")) { Write-Host 'No kirtan catalog yet. Start the batch with start-kirtan-batch.ps1.'; exit 0 }
$rows = @(Import-Csv "$dir\catalog.csv" -Encoding UTF8 | Where-Object { $_.type -eq 'kirtan' })
$st = @{}
foreach ($r in $rows) {
  $f = "$dir\$($r.id)\status.json"
  if (Test-Path $f) { $st[$r.id] = Get-Content $f -Raw -Encoding UTF8 | ConvertFrom-Json }
}
$done = @($rows | Where-Object { $st[$_.id] -and $st[$_.id].status -eq 'done' })
$failed = @($rows | Where-Object { $st[$_.id] -and $st[$_.id].status -eq 'failed' })
$left = @($rows | Where-Object { -not ($st[$_.id] -and $st[$_.id].status -eq 'done') })
$g = @{ A = 0; B = 0; C = 0 }
foreach ($r in $done) { $g[$st[$r.id].grade]++ }
$deploy = @($done | Where-Object { $st[$_.id].catalog.deployable -eq 'yes' }).Count

# Speed: seconds of work per second of audio over the tracks this batch ran (download + model + align).
$ratio = 0.8; $sumE = 0; $sumA = 0; $sumD = 0; $nD = 0
foreach ($r in $done) {
  $s = $st[$r.id]
  if ($s.duration_s) { $sumD += $s.duration_s; $nD++ }
  if ($s.steps.emis_s) { $sumE += $s.steps.emis_s + $s.steps.download_s + $s.steps.align_s; $sumA += $s.duration_s }
}
if ($sumA -gt 600) { $ratio = $sumE / $sumA }
$avgDur = if ($nD) { $sumD / $nD } else { 480 }   # kirtan tracks are about 8 minutes until measured

$running = $null; $c = $null
if (Test-Path "$dir\batch.lock") {
  $lp = (Get-Content "$dir\batch.lock" -Raw | ConvertFrom-Json).pid
  if (Get-Process -Id $lp -ErrorAction SilentlyContinue) { $running = $lp }
}
Write-Host ''
Write-Host "Kirtan tracks: $($rows.Count)   done: $($done.Count)   failed: $($failed.Count)"
Write-Host "Grades: A $($g.A)   B $($g.B)   C $($g.C)   deployable (A or B, yes): $deploy"
$curLeft = 0
if ($running) {
  Write-Host "Batch: RUNNING (pid $running)"
  if (Test-Path "$dir\current.json") {
    $c = Get-Content "$dir\current.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $mins = [math]::Round(((Get-Date) - [DateTimeOffset]::FromUnixTimeMilliseconds([int64]$c.started).LocalDateTime).TotalMinutes, 1)
    Write-Host ("Running now: {0}  {1} | {2}  step: {3}, {4} min so far" -f $c.id, $c.artist, $c.title, $c.step, $mins)
    $d = if ($c.duration_s) { [double]$c.duration_s } else { $avgDur }
    $curLeft = [math]::Max(0, $d * $ratio - $mins * 60)
  }
} elseif (Test-Path "$dir\STOP") { Write-Host 'Batch: STOPPED (a STOP was requested). Resume: start-kirtan-batch.ps1' }
else { Write-Host 'Batch: NOT RUNNING. Resume: start-kirtan-batch.ps1' }
$n = $left.Count; if ($running -and $c) { $n = [math]::Max(0, $n - 1) }
$hours = ($n * $avgDur * $ratio + $curLeft) / 3600
Write-Host ("Remaining: {0} tracks. Estimated time left: about {1:N0} h ({2:N1} min average track, {3:N2} s of work per s of audio)" -f $left.Count, $hours, ($avgDur / 60), $ratio)
if ($failed.Count) { Write-Host 'Failed (retried on the next start, up to 3 tries):'; foreach ($r in $failed) { Write-Host "  $($r.id) $($r.Title): $($st[$r.id].error)" } }
Write-Host 'Copy A/B deployable files to the app: deploy-kirtan.ps1 (add -DryRun to only list them)'
if (Test-Path "$dir\batch.log") { Write-Host '--- last lines of kirtan\batch.log'; Get-Content "$dir\batch.log" -Tail 6 -Encoding UTF8 }
