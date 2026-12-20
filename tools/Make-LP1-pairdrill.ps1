# Les Petits lesson 1: the new three-step greeting drill. Records the new English teacher lines, checks everything is in place, then publishes.
# Run from C:\SayBon:  .\tools\Make-LP1-pairdrill.ps1      Asks for your ElevenLabs key (hidden, never saved). Safe to run again.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\audio\build-pairdrill.mjs
$code = $LASTEXITCODE
if ($code -eq 42) { [Console]::Beep(880,600); Write-Host "Credits ran out. Top up and run this again. Nothing was published." -ForegroundColor Yellow; exit 42 }
if ($code -ne 0) { Write-Host "Stopped with an error (code $code). Nothing was published. Send me the lines above." -ForegroundColor Red; exit $code }
git add -A
git commit -m "Les Petits lesson 1: three-step greeting drill (repeat, answer, start) with new teacher lines"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow; Start-Sleep -Seconds 3 }
Remove-Item ".\tools\audio\pd-tmp" -Recurse -Force -ErrorAction SilentlyContinue
explorer.exe /select,"$((Resolve-Path '.\public\assets\audio\lp\pd\intro.mp3').Path)"
