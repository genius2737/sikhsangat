# usage: powershell -File keepawake.ps1 -ParentPid <pid>
# Keeps Windows from sleeping while the batch runner (ParentPid) is alive, then gives the setting back.
# Started and stopped by the batch runner. Does not stop sleep from closing a laptop lid or choosing Sleep by hand.
param([Parameter(Mandatory = $true)][int]$ParentPid)
Add-Type -Namespace SggsBatch -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
$ES_CONTINUOUS = [uint32]2147483648      # 0x80000000
$ES_SYSTEM_REQUIRED = [uint32]1          # 0x00000001
$flags = [uint32]($ES_CONTINUOUS -bor $ES_SYSTEM_REQUIRED)
try {
  while (Get-Process -Id $ParentPid -ErrorAction SilentlyContinue) {
    [void][SggsBatch.Power]::SetThreadExecutionState($flags)
    Start-Sleep -Seconds 30
  }
} finally {
  [void][SggsBatch.Power]::SetThreadExecutionState($ES_CONTINUOUS)
}
