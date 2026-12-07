# Waits for the two tunnel logs to show their trycloudflare.com address, then writes
# SHARE-LINK.txt (app address, backend address, time). Keeps watching: if a tunnel
# restarts and the address changes, the file is rewritten. Writes text only.
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfg  = Get-Content "$here\autostart.config.json" -Raw | ConvertFrom-Json
if (-not $cfg.feat_autostart) { exit 0 }
function Get-TunnelUrl($file) {
    if (-not (Test-Path $file)) { return $null }
    $m = Select-String -Path $file -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue | Select-Object -Last 1
    if ($m) { $m.Matches[0].Value } else { $null }
}
$last = ''
while ($true) {
    $web = Get-TunnelUrl "$($cfg.previewDir)\tunnel-web.log"
    $api = Get-TunnelUrl "$($cfg.previewDir)\tunnel-api.log"
    $key = "$web|$api"
    if ($web -and $api -and $key -ne $last) {
        $text = @(
            "Updated $(Get-Date -Format 'dd-MM HH:mm') by autostart",
            "APP (mobile and desktop): $web",
            "Backend address (use as -Api when building): $api",
            "On this PC only: http://localhost:$($cfg.webPort)"
        ) -join "`r`n"
        Set-Content -Path $cfg.shareLinkFile -Value $text -Encoding UTF8
        $last = $key
    }
    Start-Sleep -Seconds 20
}
