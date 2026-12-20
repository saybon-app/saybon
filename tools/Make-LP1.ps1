# Les Petits lesson 1: records the greeting couplets again (with the "now we go to the next phrase" introductions), picks the child and adult voices for the scene, and records the scene.
# Run from C:\SayBon:  .\tools\Make-LP1.ps1      Asks for your ElevenLabs key (hidden, never saved). Safe to run again.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\pick-scene-voices.mjs
node .\tools\audio\build-lp-pairs.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
node .\tools\audio\build-scenarios.mjs --force
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
git add public/assets/audio/lp tools/audio/make-audio.mjs tools/audio/build-lp-pairs.mjs tools/audio/build-scenarios.mjs tools/audio/pick-scene-voices.mjs tools/audio/scene-voices.json tools/audio/scene-voices.default.json tools/audio/scripts tools/audio/scripts-scenario tools/Make-LP1.ps1
git commit -m "Les Petits lesson 1: couplet introductions and scene voices"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow }
$pv = (Resolve-Path ".\tools\audio\voice-previews" -ErrorAction SilentlyContinue)
if ($pv) { explorer.exe $pv.Path } else { explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\lp\scenario").Path)" }
