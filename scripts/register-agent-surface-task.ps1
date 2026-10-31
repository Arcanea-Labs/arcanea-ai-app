# Register Arcanea agent-surface snapshot as a silenced scheduled task.
# Prefer this over `npm run agents:surface:watch` (no 24/7 loop).

$ErrorActionPreference = 'Stop'

$TaskName = 'ArcaneaAgentSurface'
$RepoRoot = (Resolve-Path "$PSScriptRoot\..").Path
$ScriptPath = Join-Path $RepoRoot 'scripts\agent-surface-watch.ps1'
$VbsPath = 'C:\Users\frank\scripts\run-hidden.vbs'

if (-not (Test-Path $ScriptPath)) { throw "Script not found: $ScriptPath" }
if (-not (Test-Path $VbsPath)) { throw "run-hidden.vbs not found: $VbsPath" }

schtasks /Delete /TN $TaskName /F 2>$null | Out-Null

$cmd = "wscript.exe `"$VbsPath`" `"powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$ScriptPath`" -Quiet`""
schtasks /Create /TN $TaskName /TR $cmd /SC MINUTE /MO 15 /RL LIMITED /F | Out-Null

Write-Host "[OK] Registered $TaskName (every 15 min, silenced)" -ForegroundColor Green