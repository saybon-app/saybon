# Les Petits lesson 1: bonjour, salut and au revoir as question + reply pairs, in Mira's voice. Run from C:\SayBon:  .\tools\Make-PetitsPairs.ps1
# Asks for your ElevenLabs key (hidden, never saved). Old clips are kept in tools\audio\backup-pairs.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\build-lp-pairs.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
git add public/assets/audio/lp tools/audio/make-audio.mjs tools/audio/build-lp-pairs.mjs tools/audio/scripts tools/Make-PetitsPairs.ps1
git commit -m "Les Petits lesson 1: greetings as question and reply pairs (Mira)"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow }
explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\lp").Path)"
