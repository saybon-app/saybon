# Les Petits lessons (recorded as far as your credits reach) and Grow with SayBon (referral link, tracker and ambassador badge), then publishes everything that is finished.
# Asks for your ElevenLabs key (hidden, never saved). Safe to run again: it carries on where it stopped.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))
if (-not (Test-Path ".\tools\audio\node_modules")) { Push-Location .\tools\audio; npm install; Pop-Location }
node .\tools\patch-lp-all.mjs
if ($LASTEXITCODE -eq 0) { node .\tools\patch-adult.mjs }
if ($LASTEXITCODE -ne 0) { Write-Host "Stopped before changing anything else. Send me the lines above." -ForegroundColor Red; exit 1 }
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered. The audio was moved, but no new lessons were recorded." -ForegroundColor Yellow }
if ($env:ELEVENLABS_API_KEY) { node .\tools\audio\build-lp.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "Recording stopped with an error. Send me the lines above." -ForegroundColor Red; exit 1 } }
if ($env:ELEVENLABS_API_KEY -and (Test-Path .\tools\audio\build-schools-read-intro.mjs)) { node .\tools\audio\build-schools-read-intro.mjs }
if ($env:ELEVENLABS_API_KEY) { node .\tools\audio\ad-build.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "The regular-level recording stopped with an error. Send me the lines above." -ForegroundColor Red } } else { $env:AD_NOREC = "1"; node .\tools\audio\ad-build.mjs; Remove-Item Env:\AD_NOREC }
node .\tools\patch-lp-all.mjs
if ($LASTEXITCODE -eq 0) { node .\tools\patch-adult.mjs }
if ($LASTEXITCODE -ne 0) { Write-Host "Could not switch the pages. Nothing was published. Send me the lines above." -ForegroundColor Red; exit 1 }
node .\tools\patch-grow.mjs
node .\tools\patch-orb.mjs public
node .\tools\patch-split.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "The reading/writing split could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
if (Test-Path .\tools\patch-pieces.mjs) { node .\tools\patch-pieces.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "Long sentences in pieces could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow } }
if (Test-Path .\tools\patch-mature.mjs) { node .\tools\patch-mature.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "The grown-up reading look could not be added. Everything else will still be published." -ForegroundColor Yellow } }
node .\tools\patch-schools-progress.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "Schools lessons 26 to 100 could not be set up to save. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
if (Test-Path .\tools\patch-schools.mjs) { node .\tools\patch-schools.mjs }
if ((Test-Path .\tools\patch-schools.mjs) -and ($LASTEXITCODE -ne 0)) { Write-Host "Schools A0 (100 lessons) could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
if (Test-Path .\tools\patch-write-design.mjs) { node .\tools\patch-write-design.mjs; if ($LASTEXITCODE -ne 0) { Write-Host "The new writing look could not be added. Everything else will still be published." -ForegroundColor Yellow } }
if ($LASTEXITCODE -ne 0) { Write-Host "Grow with SayBon could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
if (Test-Path .\tools\patch-referral.mjs) { node .\tools\patch-referral.mjs }
if ((Test-Path .\tools\patch-referral.mjs) -and ($LASTEXITCODE -ne 0)) { Write-Host "Personal referral links could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
if (-not (Test-Path .\functions\.env) -or -not (Select-String -Path .\functions\.env -Pattern "BREVO_API_KEY" -Quiet)) { $bk = Read-Host "Optional: your Brevo key, so thank-you certificates are emailed (just press Enter to skip)" -AsSecureString; $bp = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($bk)); if ($bp) { Add-Content -Path .\functions\.env -Value ("BREVO_API_KEY=" + $bp + "`nMAIL_FROM=saybon.fr@gmail.com"); Write-Host "Mail key saved for the functions only." -ForegroundColor Green } }
if (-not (Select-String -Path .\.gitignore -Pattern "functions/.env" -Quiet -ErrorAction SilentlyContinue)) { Add-Content -Path .\.gitignore -Value "`nfunctions/.env" }
if (Test-Path .\tools\patch-pro-link.mjs) { node .\tools\patch-pro-link.mjs }
if ((Test-Path .\tools\patch-pro-link.mjs) -and ($LASTEXITCODE -ne 0)) { Write-Host "The Professionals link could not be added. Everything else will still be published. Send me the lines above." -ForegroundColor Yellow }
git add -A
git commit -m "New three-step dialogue lessons: Les Petits and the regular levels (as far as credits reached)"
git push
for ($i = 1; $i -le 20; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { Write-Host "Deploy complete." -ForegroundColor Green; break }; Write-Host "Deploy crashed, retrying..." -ForegroundColor Yellow }
firebase deploy --only "functions:referralTrack,functions:referralList,functions:schoolsProgress,functions:refMine,functions:refClaim"
if ($LASTEXITCODE -ne 0) { Write-Host "The referral tracker could not be published yet. The Grow with SayBon button and links work, but joins will not be counted until it is. Tell me and I will fix it." -ForegroundColor Yellow }
Remove-Item ".\tools\audio\ad-tmp" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item ".\tools\audio\pd-tmp" -Recurse -Force -ErrorAction SilentlyContinue
if (Test-Path ".\tools\audio\LP-STATUS.txt") { Get-Content ".\tools\audio\LP-STATUS.txt" }
if (Test-Path ".\tools\audio\AD-STATUS.txt") { Get-Content ".\tools\audio\AD-STATUS.txt"; explorer.exe /select,"$((Resolve-Path '.\tools\audio\AD-STATUS.txt').Path)" }
