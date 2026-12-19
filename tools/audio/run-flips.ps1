# Regular lessons (A0 Tout Public, A1-C2): records the flip practice (you ask, I answer) in Eryn's voice, lesson 1 first, as far as the credit budget goes.
#   .\tools\audio\run-flips.ps1 -Budget 7000
# Asks for your ElevenLabs key (hidden, never stored). Finished clips are skipped, so it is safe to run again after a top-up.
param([int]$Budget = 7000)
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\build-flips.mjs --budget $Budget
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); [Console]::Beep(660,600) }
git add public/assets/audio/lessons tools/audio
git commit -m "Regular lessons: recorded flip practice (first batch)"
git push
if ($code -eq 42) { Write-Host "`nCredits ran out. Finished clips are saved. Top up and run again." -ForegroundColor Yellow }
elseif ($code -ne 0) { Write-Host "`nStopped with an error (code $code). Send me the lines above." -ForegroundColor Red }
else { Write-Host "`nBatch recorded and saved." -ForegroundColor Green }
explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\lessons").Path)"
