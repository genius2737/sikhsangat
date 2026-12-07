# Registers ONE Task Scheduler task that runs start-all.ps1 at logon.
# Safe by default: does nothing unless feat_autostart is true in autostart.config.json.
# Use -WhatIf to see the task without registering it. Remove it with -Unregister.
[CmdletBinding(SupportsShouldProcess)]
param([switch]$Unregister)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfg  = Get-Content "$here\autostart.config.json" -Raw | ConvertFrom-Json
if (-not $cfg.feat_autostart) { Write-Host 'feat_autostart is off in autostart.config.json. Nothing done.'; exit 0 }
if ($Unregister) {
    if ($PSCmdlet.ShouldProcess($cfg.taskName, 'Unregister task')) { Unregister-ScheduledTask -TaskName $cfg.taskName -Confirm:$false }
    exit 0
}
$ps  = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$arg = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$here\start-all.ps1`""
$action    = New-ScheduledTaskAction -Execute $ps -Argument $arg -WorkingDirectory $cfg.repoDir
$trigger   = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$settings  = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
if ($PSCmdlet.ShouldProcess($cfg.taskName, 'Register logon task')) {
    Register-ScheduledTask -TaskName $cfg.taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Sangat Saathi: helpers, tunnels and share-watch at logon' -Force | Out-Null
    Write-Host "Registered $($cfg.taskName)."
}
