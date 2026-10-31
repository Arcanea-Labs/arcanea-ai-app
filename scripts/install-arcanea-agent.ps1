#Requires -Version 5.1
<#
.SYNOPSIS
  Arcanea Agent installer — profile, fork runtime, and fork desktop.

.DESCRIPTION
  Three layers (install what you need):

  LAYER 1 — Profile (default, always)
    arcanea-agent chat  →  hermes -p arcanea-agent chat
    Identity + skills + cards. Runtime is still stock Hermes.

  LAYER 2 — Fork runtime (optional -ForkRuntime)
    pip/uv install from frankxai/arcanea-agent checkout.
    Same `hermes` CLI name; fork code + Arcanea docs/patches.

  LAYER 3 — Fork desktop (optional -ForkDesktop)
    arcanea-desktop → electron from <fork>/apps/desktop (Arcanea UI)
    NOT stock `hermes desktop` (that packages Nous Hermes.exe).

.EXAMPLE
  .\scripts\install-arcanea-agent.ps1
  .\scripts\install-arcanea-agent.ps1 -ForkDesktop
  .\scripts\install-arcanea-agent.ps1 -ForkDesktop -LaunchDesktop
#>
param(
  [switch]$LaunchDesktop,
  [switch]$FromGitHub,
  [switch]$SkipProfileUpdate,
  [switch]$ForkDesktop,
  [switch]$ForkRuntime,
  [string]$ForkRoot = $(if ($env:ARCANEA_AGENT_FORK_ROOT) { $env:ARCANEA_AGENT_FORK_ROOT } else { "C:\Users\frank\arcanea-agent" })
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$ProfileLocal = Join-Path $RepoRoot 'profiles\arcanea-agent'
$ProfileRemote = 'github.com/frankxai/arcanea-agent-profile'
$BinDir = Join-Path $env:USERPROFILE '.local\bin'
$ArcaneaDir = Join-Path $env:USERPROFILE '.arcanea'

function Write-Layer($n, $title, $body) {
  Write-Host "  [$n] $title" -ForegroundColor Cyan
  Write-Host "      $body" -ForegroundColor DarkGray
}

Write-Host ''
Write-Host 'Arcanea Agent Installer' -ForegroundColor Cyan
Write-Host '=======================' -ForegroundColor DarkGray
Write-Host ''
Write-Host 'What you are installing:' -ForegroundColor White
Write-Layer 1 'Profile' 'arcanea-agent = Hermes profile alias (skills, SOUL, cards)'
if ($ForkRuntime) { Write-Layer 2 'Fork runtime' "hermes CLI from $ForkRoot" }
if ($ForkDesktop) { Write-Layer 3 'Fork desktop' 'arcanea-desktop = Arcanea Electron shell on fork' }
Write-Host ''

# --- Hermes CLI (required for Layer 1+) ---
$hermes = Get-Command hermes -ErrorAction SilentlyContinue
if (-not $hermes) {
  Write-Host 'Hermes CLI not found.' -ForegroundColor Yellow
  Write-Host 'Install base runtime: https://hermes-agent.nousresearch.com/' -ForegroundColor Gray
  Write-Host 'Then re-run this script.' -ForegroundColor Yellow
  exit 1
}
Write-Host "Hermes runtime: $((& hermes --version 2>&1 | Select-Object -First 1))" -ForegroundColor Green
Write-Host "  path: $($hermes.Source)" -ForegroundColor DarkGray

# --- Layer 1: Profile ---
if (-not $SkipProfileUpdate) {
  if ($FromGitHub) {
    & hermes profile install $ProfileRemote --name arcanea-agent --alias --force -y
  } elseif (Test-Path $ProfileLocal) {
    & hermes profile install $ProfileLocal --name arcanea-agent --alias --force -y
  } else {
    & hermes profile install $ProfileRemote --name arcanea-agent --alias --force -y
  }
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
# Do NOT switch global active profile — stock `hermes desktop` should keep `default`.
# Arcanea desktop pins arcanea-agent via %APPDATA%\Arcanea Agent\active-profile.json only.

# --- Layer 2: Fork runtime (optional) ---
$forkInstalled = $false
if ($ForkRuntime -and (Test-Path $ForkRoot)) {
  Write-Host ''
  Write-Host "Layer 2: Installing fork runtime from $ForkRoot ..." -ForegroundColor Cyan
  Push-Location $ForkRoot
  if (Get-Command uv -ErrorAction SilentlyContinue) {
    uv pip install -e ".[all]" 2>&1 | Select-Object -Last 5
    $forkInstalled = $LASTEXITCODE -eq 0
  } else {
    Write-Host '  uv not found — skip fork runtime pip install. Use stock Hermes.' -ForegroundColor Yellow
  }
  Pop-Location
} elseif ($ForkRuntime) {
  Write-Host "Fork root not found: $ForkRoot" -ForegroundColor Yellow
}

# --- Env + manifest ---
if (-not (Test-Path $ArcaneaDir)) { New-Item -ItemType Directory -Path $ArcaneaDir -Force | Out-Null }
if (-not (Test-Path $BinDir)) { New-Item -ItemType Directory -Path $BinDir -Force | Out-Null }

$envFile = Join-Path $ArcaneaDir 'agent.env'
@"
# Arcanea Agent paths
ARCANEA_REPO=$($RepoRoot -replace '\\','/')
ARCANEA_AGENT_FORK_ROOT=$($ForkRoot -replace '\\','/')
ARCANEA_SIS_HOME=$($env:USERPROFILE -replace '\\','/')/Starlight-Intelligence-System
"@ | Set-Content -Path $envFile -Encoding UTF8

# --- Layer 3: arcanea-desktop launcher ---
$desktopBat = Join-Path $BinDir 'arcanea-desktop.bat'
$arcaneaUserData = Join-Path $env:APPDATA 'Arcanea Agent'
$desktopContent = @"
@echo off
setlocal
REM Arcanea Agent Desktop — fork Electron (Arcanea Studio UI). NOT stock Hermes.exe.
set "ARCANEA_AGENT_FORK_ROOT=$ForkRoot"
set "FORK_DESKTOP=$ForkRoot\apps\desktop"
set "HERMES_DESKTOP_CWD=%CD%"
REM UI = fork electron. Backend = stock hermes on PATH + active-profile.json.
REM Do NOT set HERMES_HOME or HERMES_DESKTOP_HERMES_ROOT — breaks backend OAuth.

powershell -NoProfile -Command "New-Item -ItemType Directory -Force -Path '$arcaneaUserData' | Out-Null; @{profile='arcanea-agent'} | ConvertTo-Json | Set-Content -Path '$arcaneaUserData\active-profile.json' -Encoding UTF8"

if not exist "%FORK_DESKTOP%\package.json" (
  echo [arcanea-desktop] Fork desktop not found: %FORK_DESKTOP%
  exit /b 1
)

if not exist "%FORK_DESKTOP%\dist\index.html" (
  echo [arcanea-desktop] Building renderer dist...
  pushd "%FORK_DESKTOP%"
  call npm run build
  if errorlevel 1 exit /b 1
  popd
)

pushd "%FORK_DESKTOP%"
call npm exec -- electron . %*
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%
"@
Set-Content -Path $desktopBat -Value $desktopContent -Encoding ASCII

# --- arcanea-agent.cmd clarity wrapper (optional override of alias) ---
$agentCmd = Join-Path $BinDir 'arcanea-agent.cmd'
$agentContent = @"
@echo off
REM Arcanea Agent chat — Hermes + arcanea-agent profile (Layer 1)
REM For desktop UI use: arcanea-desktop
hermes -p arcanea-agent %*
"@
Set-Content -Path $agentCmd -Value $agentContent -Encoding ASCII

# --- Setup manifest ---
$manifest = @{
  installedAt = (Get-Date).ToString('o')
  version = '0.2.0'
  layers = @{
    profile = @{
      name = 'arcanea-agent'
      version = '0.2.0'
      command = 'arcanea-agent chat  ->  hermes -p arcanea-agent chat'
      aliasFile = (Join-Path $BinDir 'arcanea-agent.bat')
      isHermesAlias = $true
    }
    runtime = @{
      stockHermes = $hermes.Source
      forkRoot = if (Test-Path $ForkRoot) { $ForkRoot } else { $null }
      forkRuntimeInstalled = $forkInstalled
    }
    desktop = @{
      command = 'arcanea-desktop'
      launcher = $desktopBat
      hermesRoot = if (Test-Path $ForkRoot) { $ForkRoot } else { $null }
      stockHermesInstaller = 'https://hermes-agent.nousresearch.com/'
      note = 'arcanea-desktop runs fork electron . with Arcanea Studio. Stock hermes desktop = Nous Hermes.exe.'
    }
  }
  commands = @{
    chat = 'arcanea-agent chat'
    desktopArcanea = 'arcanea-desktop'
    desktopStock = 'hermes -p arcanea-agent desktop'
    profile = 'hermes profile show arcanea-agent'
  }
}
$manifest | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $ArcaneaDir 'agent-setup.json') -Encoding UTF8

# --- Summary ---
Write-Host ''
Write-Host 'Installed. Command map:' -ForegroundColor Green
Write-Host ''
Write-Host '  COMMAND              WHAT IT ACTUALLY IS' -ForegroundColor White
Write-Host '  -------------------  ----------------------------------------' -ForegroundColor DarkGray
Write-Host '  arcanea-agent chat   hermes -p arcanea-agent chat (profile)' -ForegroundColor Gray
Write-Host '  arcanea-desktop      fork electron . (Arcanea Studio UI)' -ForegroundColor Gray
Write-Host '  hermes desktop       stock Nous Hermes desktop shell' -ForegroundColor Gray
Write-Host ''
Write-Host "  Manifest: $ArcaneaDir\agent-setup.json" -ForegroundColor DarkGray
Write-Host "  Profile:  hermes profile show arcanea-agent" -ForegroundColor DarkGray
Write-Host '  Docs:     https://arcanea.ai/agent' -ForegroundColor DarkGray
Write-Host ''

if ($LaunchDesktop) {
  if (Test-Path (Join-Path $ForkRoot 'apps\desktop\package.json')) {
    Write-Host 'Launching Arcanea fork desktop ...' -ForegroundColor Cyan
    & $desktopBat
  } else {
    Write-Host 'Fork desktop not found — launching stock Hermes desktop ...' -ForegroundColor Yellow
    & hermes -p arcanea-agent desktop
  }
} elseif ($ForkDesktop -and (Test-Path $ForkRoot)) {
  Write-Host 'Next: arcanea-desktop' -ForegroundColor Cyan
}