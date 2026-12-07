# SayBon: records lessons 1 to 7 of A2, B1, B2, C1 and C2, then commits, pushes and deploys whatever finished.
# Asks for your ElevenLabs key (hidden). If the credits run out it beeps, deploys what is finished, and you run it again after topping up: it carries on where it stopped.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
$stopped = $false
$ids = @(); foreach ($lv in "a2","b1","b2","c1","c2") { $ids += @(1..7 | ForEach-Object { "$lv-l$_" }) }
$done = 0
foreach ($id in $ids) {
  if (Test-Path ".\public\assets\audio\professional\$id\steps.json") { continue }
  Write-Host "`n=== Lesson $id ===" -ForegroundColor Cyan
  node .\tools\pro-audio\generate.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { [Console]::Beep(880,600); [Console]::Beep(660,600); Write-Host "`nSTOPPED at $id (credits or an error, see above). Everything before it is finished." -ForegroundColor Red; $stopped = $true; break }
  node .\tools\pro-audio\build-steps.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { Write-Host "$id could not be cut into cards." -ForegroundColor Red; $stopped = $true; break }
  $done++
  if ($done % 10 -eq 0) { node .\tools\pro-audio\make-ready.mjs | Out-Null; git add public tools/pro-audio/*.mjs tools/pro-audio/*.ps1 tools/pro-audio/*.txt tools/pro-audio/*.json; git commit -q -m "Pro lessons: progress save ($id)"; Write-Host "Progress saved locally." -ForegroundColor DarkGray }
}
node .\tools\pro-audio\make-ready.mjs
git add public tools/pro-audio/*.mjs tools/pro-audio/*.ps1 tools/pro-audio/*.txt tools/pro-audio/*.json
git commit -m "Lessons 1-7 of A2, B1, B2, C1, C2"
git push
firebase deploy --only hosting
if ($stopped) { Write-Host "`nNot everything is recorded yet. Top up your credits and run this same block again; it carries on where it stopped. Lessons without audio show as Coming soon." -ForegroundColor Yellow }
else { Write-Host "`nLessons 1 to 7 of A2, B1, B2, C1 and C2 are recorded and live." -ForegroundColor Green }
explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\professional\ready-index.json").Path)"
