# SayBon: make the A0 Lesson 1 audio, then commit, push and deploy.
#   run.ps1            full lesson, then git commit + push + firebase deploy
#   run.ps1 -Preview   only the welcome intro, to listen to first (no git, no deploy)
# It asks for your ElevenLabs key every time. The key is kept for this PowerShell window only and is never saved to a file.
param([switch]$Preview)
$ErrorActionPreference = "Stop"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))

$secure = Read-Host "Paste your ElevenLabs API key (what you type is hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$plain = $plain.Trim()
if (-not $plain) { Write-Host "`nNo key entered, so nothing was done." -ForegroundColor Yellow; exit 1 }
$env:ELEVENLABS_API_KEY = $plain

if ($Preview) {
  node .\tools\pro-audio\generate.mjs --preview
  if ($LASTEXITCODE -ne 0) { Write-Host "`nPreview did not finish." -ForegroundColor Red; exit 1 }
  Write-Host "Listen to tools\pro-audio\out\preview.mp3, then run the full command when you are happy with it." -ForegroundColor Green
  exit 0
}

node .\tools\pro-audio\generate.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "`nAudio step did not finish, so nothing was committed or deployed." -ForegroundColor Red; exit 1 }

git add public/assets/audio/professional/a0-l1 tools/pro-audio
git commit -m "Add French for Professionals A0 lesson 1 audio (ElevenLabs)"
git push
if ($LASTEXITCODE -ne 0) { Write-Host "`ngit push failed, so the deploy was skipped." -ForegroundColor Red; exit 1 }

firebase deploy --only hosting
if ($LASTEXITCODE -ne 0) { Write-Host "`nFirebase deploy failed." -ForegroundColor Red; exit 1 }
Write-Host "`nDone. Lesson audio is live at /assets/audio/professional/a0-l1/lesson.mp3" -ForegroundColor Green
