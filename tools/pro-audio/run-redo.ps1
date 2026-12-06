# SayBon: re-records A0 and A1 lessons 1 to 100 with the new dialogue format (clips are reused, so it costs very little), then commits, pushes and deploys whatever finished.
# Asks for your ElevenLabs key (hidden). If the credits run out it beeps, deploys what is finished, and you run it again after topping up: it carries on where it stopped.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
$secure = Read-Host "Paste your ElevenLabs API key (hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:ELEVENLABS_API_KEY = $plain.Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key entered." -ForegroundColor Yellow; exit 1 }
$stopped = $false
$ids = @(1..100 | ForEach-Object { "a0-l$_" }) + @(1..100 | ForEach-Object { "a1-l$_" })
$done = 0
foreach ($id in $ids) {
  if (-not (Test-Path ".\tools\pro-audio\$id.script.txt")) { continue }
  if (Test-Path ".\public\assets\audio\professional\$id\dialogue-v3.txt") { continue }
  Write-Host "`n=== Lesson $id ===" -ForegroundColor Cyan
  node .\tools\pro-audio\generate.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { [Console]::Beep(880,600); [Console]::Beep(660,600); Write-Host "`nSTOPPED at $id (credits or an error, see above). Everything before it is finished." -ForegroundColor Red; $stopped = $true; break }
  node .\tools\pro-audio\build-steps.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { Write-Host "$id could not be cut into cards." -ForegroundColor Red; $stopped = $true; break }
  Set-Content ".\public\assets\audio\professional\$id\dialogue-v3.txt" "v3"
  $done++
  if ($done % 10 -eq 0) { node .\tools\pro-audio\make-ready.mjs | Out-Null; git add public tools/pro-audio/*.mjs tools/pro-audio/*.ps1 tools/pro-audio/*.txt tools/pro-audio/*.json; git commit -q -m "Pro lessons: progress save ($id)"; Write-Host "Progress saved locally." -ForegroundColor DarkGray }
}
node .\tools\pro-audio\make-ready.mjs
git add public tools/pro-audio/*.mjs tools/pro-audio/*.ps1 tools/pro-audio/*.txt tools/pro-audio/*.json
git commit -m "Interactive dialogue format for A0 and A1"
git push
firebase deploy --only hosting
if ($stopped) { Write-Host "`nNot everything is recorded yet. Top up your credits and run this same block again; it carries on where it stopped. Lessons without audio show as Coming soon." -ForegroundColor Yellow }
else { Write-Host "`nA0 lessons 1 to 100 and A1 lessons 1 to 100 are recorded and live." -ForegroundColor Green }
explorer.exe /select,"$((Resolve-Path ".\public\assets\audio\professional\ready-index.json").Path)"

