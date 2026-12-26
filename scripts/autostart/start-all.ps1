# Runs at logon (started by the scheduled task). Starts, only if not already listening:
#   1. backend helper   (node backend/keepalive.js, which starts server.js again if it ever stops; port backendPort)
#   2. web helper       (backend/webstatic.js of the repo: small, pressed files; preview-static.js when the repo has none; port webPort)
#   3. two quick tunnels (cloudflared) to those ports
#   4. share-watch      (share-watch.ps1) which writes the new address to SHARE-LINK
# Never kills anything. Does nothing unless feat_autostart is true.
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfg  = Get-Content "$here\autostart.config.json" -Raw | ConvertFrom-Json
if (-not $cfg.feat_autostart) { exit 0 }
$env:TEMP = $cfg.tempDir; $env:TMP = $cfg.tempDir
New-Item -ItemType Directory -Force $cfg.tempDir, $cfg.previewDir | Out-Null
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
$log = Join-Path $cfg.previewDir 'autostart.log'
function Log($m) { "$(Get-Date -Format s) $m" | Add-Content $log }
function Test-Port($p) { [bool](Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue) }
function Start-Hidden($exe, $argList, $out, $err, $wd) {
    Start-Process -FilePath $exe -ArgumentList $argList -WorkingDirectory $wd -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err | Out-Null
}
$node = (Get-Command node -ErrorAction Stop).Source
if (-not (Test-Port $cfg.backendPort)) {
    $env:PORT = [string]$cfg.backendPort  # server.js and keepalive.js listen on and look at this port (4000 when it is not set)
    Start-Hidden $node 'keepalive.js' "$($cfg.previewDir)\backend.log" "$($cfg.previewDir)\backend-error.log" "$($cfg.repoDir)\backend"
    Log "backend started on $($cfg.backendPort)"
}
if (-not (Test-Port $cfg.webPort)) {
    $webHelper = "$($cfg.repoDir)\backend\webstatic.js"
    if (-not (Test-Path -LiteralPath $webHelper)) { $webHelper = "$($cfg.previewDir)\preview-static.js" }
    Start-Hidden $node "`"$webHelper`" `"$($cfg.previewDir)\web`" $($cfg.webPort)" "$($cfg.previewDir)\web.log" "$($cfg.previewDir)\web-error.log" $cfg.previewDir
    Log "web helper started on $($cfg.webPort)"
}
# Fresh logs so share-watch only sees this boot's addresses.
foreach ($t in @(@('api',$cfg.backendPort), @('web',$cfg.webPort))) {
    $out = "$($cfg.previewDir)\tunnel-$($t[0]).log"
    if (Test-Path $out) { Remove-Item $out -Force }
    Start-Hidden $cfg.cloudflared "tunnel --no-autoupdate --url http://127.0.0.1:$($t[1])" "$($cfg.previewDir)\tunnel-$($t[0]).out" $out $cfg.previewDir
    Log "tunnel $($t[0]) started"
}
Start-Hidden "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$here\share-watch.ps1`"" "$($cfg.previewDir)\share-watch.out" "$($cfg.previewDir)\share-watch.err" $here
Log 'share-watch started'
