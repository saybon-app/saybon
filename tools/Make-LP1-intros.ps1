# Les Petits lesson 1: new spoken introductions for Salut ("Now we move on to Salut, which means hi") and Au revoir. Everything else in those recordings stays exactly as you approved it.
# Run from C:\SayBon:  .\tools\Make-LP1-intros.ps1      Asks for your ElevenLabs key (hidden, never saved). Safe to run again.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\splice-intros.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
node .\tools\audio\build-scenarios.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Send me the lines above." -ForegroundColor Red; exit $code }
# new version number so phones and browsers fetch the new recordings
$f1 = ".\public\levels\scene-paris\scene-ui.js"; (Get-Content $f1 -Raw) -replace "(dn\+'\.(json|mp3)\?v=)\d+", '${1}8' | Set-Content $f1 -NoNewline
git add -A
git commit -m "Les Petits lesson 1: new introductions for Salut and Au revoir"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow; Start-Sleep -Seconds 3 }
explorer.exe /select,"$((Resolve-Path '.\public\assets\audio\lp\lesson1_drill_salut.mp3').Path)"
