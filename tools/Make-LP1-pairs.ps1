# Les Petits lesson 1: records the new introduction, the three greeting pairs and the scene voices again, all marked as French (French in Eryn's voice, the voice your approved sound was made in), and updates the words on the first screen.
# Run from C:\SayBon:  .\tools\Make-LP1-pairs.ps1      Asks for your ElevenLabs key (hidden, never saved). Safe to run again.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\make-audio.mjs --level a0-les-petits --lesson 1 --name lesson1_part1 --script .\tools\audio\scripts\LP1_intro.txt --outdir .\public\assets\audio\lp --notag
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
node .\tools\audio\build-lp-pairs.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
node .\tools\audio\build-scenarios.mjs --force
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
node .\tools\patch-intro1.mjs C:\SayBon
# new version numbers so phones and browsers fetch the new recordings
$f1 = ".\public\levels\scene-paris\scene-ui.js"; (Get-Content $f1 -Raw) -replace "(dn\+'\.(json|mp3)\?v=)\d+", '${1}9' -replace "(_part'\+partNum\+'\.mp3\?v=)'", '${1}9''' | Set-Content $f1 -NoNewline
$f2 = ".\public\levels\A0\les-petits\lesson-engine.js"; (Get-Content $f2 -Raw) -replace "scene-ui\.js\?v=\d+", "scene-ui.js?v=66" | Set-Content $f2 -NoNewline
git add -A
git commit -m "Les Petits lesson 1: new introduction and greeting pairs in the approved voice"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow; Start-Sleep -Seconds 3 }
explorer.exe /select,"$((Resolve-Path '.\public\assets\audio\lp\lesson1_part1.mp3').Path)"
