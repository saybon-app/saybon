# Les Petits: moves old audio to the right lessons, records the new three-step lessons (stops cleanly if credits run out), then publishes what is finished.
# Asks for your ElevenLabs key (hidden, never saved). Safe to run again: it carries on where it stopped.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\patch-lp-all.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "Stopped before changing anything else. Send me the lines above." -ForegroundColor Red; exit 1 }
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered. The audio was moved, but no new lessons were recorded." -ForegroundColor Yellow }
if ($env:ELEVENLABS_API_KEY) { node .\tools\audio\build-lp.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "Recording stopped with an error. Send me the lines above." -ForegroundColor Red; exit 1 } }
node .\tools\patch-lp-all.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "Could not switch the pages. Nothing was published. Send me the lines above." -ForegroundColor Red; exit 1 }
git add -A
git commit -m "Les Petits: old audio moved to the right lessons, new three-step lessons (as far as credits reached)"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow }
Remove-Item ".\tools\audio\pd-tmp" -Recurse -Force -ErrorAction SilentlyContinue
if (Test-Path ".\tools\audio\LP-STATUS.txt") { Get-Content ".\tools\audio\LP-STATUS.txt"; explorer.exe /select,"$((Resolve-Path '.\tools\audio\LP-STATUS.txt').Path)" }
