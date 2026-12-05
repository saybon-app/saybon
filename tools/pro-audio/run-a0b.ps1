# SayBon: records A0 lessons 15 to 24, then commits, pushes and deploys whatever finished.
# Asks for your ElevenLabs key (hidden). If the credits run out it beeps, tells you, deploys what is finished, and you run it again later to carry on.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
$stopped = $false
$ids = @(15..24 | ForEach-Object { "a0-l$_" })
if (-not $stopped) {
  foreach ($id in $ids) {
    $n = $id
    if (Test-Path ".\public\assets\audio\professional\$id\steps.json") { Write-Host "Lesson $n is already recorded, skipping." -ForegroundColor DarkGray; continue }
    Write-Host "`n=== Lesson $n ===" -ForegroundColor Cyan
    node .\tools\pro-audio\generate.mjs --lesson=$id
    if ($LASTEXITCODE -ne 0) { [Console]::Beep(880,600); [Console]::Beep(660,600); Write-Host "`nSTOPPED at lesson $n (credits or an error, see above). Lessons before it are finished." -ForegroundColor Red; $stopped = $true; break }
    node .\tools\pro-audio\build-steps.mjs --lesson=$id
    if ($LASTEXITCODE -ne 0) { Write-Host "Lesson $n could not be cut into cards." -ForegroundColor Red; $stopped = $true; break }
  }
}
git add public tools/pro-audio/*.mjs tools/pro-audio/*.ps1 tools/pro-audio/*.txt tools/pro-audio/words.json
git commit -m "A0 lessons 15-24: time and appointments"
git push
firebase deploy --only hosting
if ($stopped) { Write-Host "`nSome audio is still missing. Add credits and run this same block again; it carries on where it stopped. Lessons without audio show as Coming soon." -ForegroundColor Yellow }
else { Write-Host "`nA0 lessons 15 to 24 are recorded and live." -ForegroundColor Green }

explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\professional\a0-l15").Path)"
