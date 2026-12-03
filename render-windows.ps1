param(
  [ValidateSet('Test', 'Full')]
  [string]$Mode = 'Test'
)

$ErrorActionPreference = 'Stop'
$repoRoot = $PSScriptRoot
$baseDir = Join-Path $repoRoot 'base'
$entryPoint = Join-Path $baseDir 'src/index.ts'
$remotionCli = Join-Path $baseDir 'node_modules/@remotion/cli/remotion-cli.js'
$composition = 'Pilot04Sleep'
$fps = 30
$fullFrames = 1174
$testFrames = 300

function Stop-WithMessage([string]$Message) {
  Write-Host "`nERROR: $Message" -ForegroundColor Red
  exit 1
}

if (-not (Test-Path $baseDir -PathType Container)) {
  Stop-WithMessage "Can't find the repo's base folder: $baseDir"
}
if (-not (Test-Path $entryPoint -PathType Leaf)) {
  Stop-WithMessage "Can't find Remotion entry point: $entryPoint"
}
if (-not (Test-Path $remotionCli -PathType Leaf)) {
  Stop-WithMessage "Dependencies are missing. From the repository, run: cd base; npm install"
}

$nodeVersion = (& node --version 2>$null)
if ($LASTEXITCODE -ne 0 -or $nodeVersion -notmatch '^v22\.') {
  Stop-WithMessage "Node.js 22.x is required; found '$nodeVersion'. Install Node 22 LTS from https://nodejs.org/en/download/ and reopen PowerShell."
}

$chromeCandidates = @()
if ($env:ProgramFiles) {
  $chromeCandidates += Join-Path $env:ProgramFiles 'Google/Chrome/Application/chrome.exe'
}
if (${env:ProgramFiles(x86)}) {
  $chromeCandidates += Join-Path ${env:ProgramFiles(x86)} 'Google/Chrome/Application/chrome.exe'
}
if ($env:LOCALAPPDATA) {
  $chromeCandidates += Join-Path $env:LOCALAPPDATA 'Google/Chrome/Application/chrome.exe'
}
$chromePath = $chromeCandidates | Where-Object { Test-Path $_ -PathType Leaf } | Select-Object -First 1
if (-not $chromePath) {
  Stop-WithMessage 'Google Chrome was not found in its standard Windows install locations. Install Chrome, then rerun.'
}

$runningChrome = Get-Process -Name chrome -ErrorAction SilentlyContinue
if ($runningChrome) {
  Stop-WithMessage 'Chrome is still running. Close every Chrome window (including background Chrome apps) and rerun. This script will not kill or close your apps.'
}

$os = Get-CimInstance Win32_OperatingSystem
$freeMemoryMB = [math]::Floor($os.FreePhysicalMemory / 1024)
$minimumFreeMemoryMB = if ($Mode -eq 'Test') { 1024 } else { 2048 }
$recommendedFreeMemoryMB = if ($Mode -eq 'Test') { 1536 } else { 3072 }
if ($freeMemoryMB -lt $minimumFreeMemoryMB) {
  Stop-WithMessage "Only about $freeMemoryMB MB RAM is free; $Mode mode requires at least $minimumFreeMemoryMB MB. On this 8 GB PC, restart, close Chrome and other apps, plug in the charger, then rerun. The script will not kill apps or remove files."
}
if ($freeMemoryMB -lt $recommendedFreeMemoryMB) {
  Write-Warning "Only about $freeMemoryMB MB RAM is free. This is marginal; close more apps first if possible. Full resolution in particular may run out of memory."
}

$desktop = [Environment]::GetFolderPath('Desktop')
if (-not $desktop -or -not (Test-Path $desktop -PathType Container)) {
  Stop-WithMessage 'Windows did not return a valid Desktop folder path.'
}
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if ($Mode -eq 'Test') {
  $frameCount = $testFrames
  $scale = '0.5'
  $outputPath = Join-Path $desktop "Pilot-04-sleep-test-540x960-$timestamp.mp4"
  $framesArg = '--frames=0-299'
  $description = '10-second 540x960 test (frames 0-299)'
} else {
  $frameCount = $fullFrames
  $scale = '1'
  $outputPath = Join-Path $desktop "Pilot-04-sleep-1080x1920-$timestamp.mp4"
  $framesArg = $null
  $description = 'full 1080x1920 Pilot04Sleep (1174 frames)'
}

# Explicitly select Chrome's ANGLE WebGL path and one render worker. Do not disable
# the GPU, override Chrome's GPU blocklist, or substitute packaged Chromium/SwiftShader.
$renderArgs = @(
  $remotionCli,
  'render',
  'src/index.ts',
  $composition,
  $outputPath,
  '--codec=h264',
  '--crf=18',
  '--pixel-format=yuv420p',
  '--audio-codec=aac',
  '--audio-bitrate=192k',
  "--scale=$scale",
  '--concurrency=1',
  '--gl=angle',
  "--browser-executable=$chromePath"
)
if ($framesArg) {
  $renderArgs += $framesArg
}

Write-Host "Pilot 4 Windows render: $description" -ForegroundColor Cyan
Write-Host "Node: $nodeVersion | Chrome: $chromePath | free RAM: about $freeMemoryMB MB"
Write-Host "Composition: $composition | $fps fps | $frameCount frames | scale $scale"
Write-Host 'Renderer: installed Google Chrome + ANGLE (hardware WebGL requested), concurrency 1; no SwiftShader fallback.'
Write-Host "Output: $outputPath"
Write-Host 'The existing Remotion config and composition are used directly; no files are deleted or overwritten.'

$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
Push-Location $baseDir
try {
  & node @renderArgs
  $renderExitCode = $LASTEXITCODE
} finally {
  Pop-Location
  $stopwatch.Stop()
}

if ($renderExitCode -ne 0) {
  Stop-WithMessage "Remotion exited with code $renderExitCode. No automatic retry or software-rendering fallback was attempted. Check Chrome/WebGL and RAM, then use the test mode before trying a full render. Any partial output is left untouched at: $outputPath"
}

$elapsedSeconds = [math]::Round($stopwatch.Elapsed.TotalSeconds, 1)
$secondsPerFrame = [math]::Round($elapsedSeconds / $frameCount, 3)
if (-not (Test-Path $outputPath -PathType Leaf)) {
  Stop-WithMessage "Remotion returned success but the expected MP4 was not found: $outputPath"
}
Write-Host "`nRender complete in $elapsedSeconds seconds ($secondsPerFrame s/frame)." -ForegroundColor Green
Write-Host "MP4: $outputPath" -ForegroundColor Green
