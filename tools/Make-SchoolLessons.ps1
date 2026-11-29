# French for Schools - builds Eryn's audio for all 75 lessons (intros first, then drills and conversations).
# Run from C:\SayBon:   powershell -ExecutionPolicy Bypass -File tools\Make-SchoolLessons.ps1
param([string]$Level = "", [int]$Lesson = 0, [switch]$Force)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location (Join-Path $root "tools\audio")
if (-not (Test-Path "node_modules\ffmpeg-static")) { npm install --no-audit --no-fund }
if (-not $env:ELEVENLABS_API_KEY) {
  $s = Read-Host "Paste your ElevenLabs API key (hidden)" -AsSecureString
  $env:ELEVENLABS_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
}
$a = @("build-schools.mjs", "--phase", "all")
if ($Level) { $a += @("--level", $Level) }
if ($Lesson) { $a += @("--lesson", "$Lesson") }
if ($Force) { $a += "--force" }
& node @a
$code = $LASTEXITCODE
$out = Join-Path $root "public\assets\audio\lp"
if ($code -eq 42) { Write-Host "`nCredits finished. Everything done so far is saved. Lessons without audio use the browser voice. Top up and run this again to continue." -ForegroundColor Yellow }
elseif ($code -eq 0) { Write-Host "`nAll done." -ForegroundColor Green }
if (Test-Path $out) { Start-Process explorer.exe $out }
