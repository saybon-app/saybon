# French for Schools: records ALL missing teacher audio. Reading lessons first (every level in turn), then the missing oral lessons, one per level in turn.
# Asks for your ElevenLabs key (hidden, never stored). If credits run out it beeps, publishes what is finished, and you run it again after topping up: it carries on where it stopped.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
node .\tools\audio\build-schools-all.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); [Console]::Beep(660,600) }
node .\tools\audio\build-schools-all.mjs --check
git add public/assets/audio tools/audio/*.mjs tools/audio/*.ps1 tools/audio/scripts tools/schools
git commit -m "French for Schools: reading and oral lesson audio"
git push
for ($i = 1; $i -le 20; $i++) {
  firebase deploy --only hosting
  if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }
  Write-Host "Deploy crashed (exit $LASTEXITCODE). Retrying..." -ForegroundColor Yellow
}
if ($code -eq 42) { Write-Host "`nCredits ran out. What was finished is live. Top up and run .\tools\audio\run-schools.ps1 again." -ForegroundColor Yellow }
elseif ($code -ne 0) { Write-Host "`nStopped with an error (code $code). Send me the lines above." -ForegroundColor Red }
else { Write-Host "`nAll French for Schools audio is built." -ForegroundColor Green }
explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\lp").Path)"
