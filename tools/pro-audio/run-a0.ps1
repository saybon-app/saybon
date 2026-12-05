# SayBon: records the A0 word bank, then A0 lessons 7 to 14 and A1 lessons 1 to 20, then commits, pushes and deploys whatever finished.
# Asks for your ElevenLabs key (hidden). If the credits run out it beeps, tells you, deploys what is finished, and you run it again later to carry on.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
$stopped = $false
node .\tools\pro-audio\make-words.mjs
if ($LASTEXITCODE -ne 0) { $stopped = $true }
if (-not $stopped) {
  $ids = @(7..14 | ForEach-Object { "a0-l$_" }) + @(1..20 | ForEach-Object { "a1-l$_" })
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
git commit -m "A0 lessons 7-14, A1 lessons 1-20, word bank and picker audio"
git push
firebase deploy --only hosting
if ($stopped) { Write-Host "`nSome audio is still missing. Add credits and run this same block again; it carries on where it stopped. Lessons without audio show as Coming soon." -ForegroundColor Yellow }
else { Write-Host "`nAll of A0 lessons 7 to 14 and A1 lessons 1 to 20 are recorded and live." -ForegroundColor Green }
