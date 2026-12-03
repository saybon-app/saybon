# SayBon: new A0 lesson 1 audio inside the EXISTING lesson design + calm music under every lesson.
# Cuts public\assets\audio\professional\a0-l1\lesson.mp3 into the lesson's own audio files, then git push + Firebase deploy.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (Test-Path "public\professional\a0-lesson1.html") { Remove-Item "public\professional\a0-lesson1.html" -Force }   # leftover from the earlier attempt

node tools\pro-audio\cut-a0-l1.mjs
if ($LASTEXITCODE -ne 0) { throw "Cutting the audio failed. Nothing was pushed or deployed." }

git add -A public tools
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -m "A0 lesson 1: new recorded audio in the existing lesson (intro, phrases, dialogue); calm background music under every lesson" }
git push origin main
if ($LASTEXITCODE -ne 0) { throw "git push failed" }

firebase deploy --only hosting --project saybon-3e3c2
if ($LASTEXITCODE -ne 0) { throw "firebase deploy failed" }
Write-Host "Done. Hard refresh once (Ctrl+Shift+R)." -ForegroundColor Green
