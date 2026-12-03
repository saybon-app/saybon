# SayBon - French for Professionals - A0 Lesson 2 (Formal Greetings & Professional Conversation)
#   - Same page design, same cards and recorders as Lesson 1. No subtitles.
#   - Part headings, conversations voiced by Eryn + a male voice, every repetition kept.
#   - Long speaking windows are free turns (a tick, no percentage).
#   - The hub's second A0 lesson opens the new page; finishing it marks core lessons 3 + 4 done.
# Asks for your ElevenLabs key (hidden, this window only, never saved), makes the audio with model v4,
# cuts it into steps, then git commit + push + Firebase deploy. Lesson 1 audio is NOT regenerated.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

node tools\pro-audio\apply-pro-lesson2.mjs
if ($LASTEXITCODE -ne 0) { throw "Could not update the lesson pages. Nothing was generated, pushed or deployed." }

$secure = Read-Host "Paste your ElevenLabs API key (what you type is hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$plain = $plain.Trim()
if (-not $plain) { Write-Host "No key entered, so nothing was done." -ForegroundColor Yellow; exit 1 }
$env:ELEVENLABS_API_KEY = $plain
$plain = $null

try {
  node tools\pro-audio\generate.mjs --lesson=a0-l2
  if ($LASTEXITCODE -ne 0) { throw "The audio step did not finish. Nothing was pushed or deployed." }

  node tools\pro-audio\build-steps.mjs --lesson=a0-l2
  if ($LASTEXITCODE -ne 0) { throw "Cutting the lesson steps failed. Nothing was pushed or deployed." }

  git add -A public tools
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -m "Pro A0 lesson 2: formal greetings and professional conversation (two voices, parts, free turns)" }
  git push origin main
  if ($LASTEXITCODE -ne 0) { throw "git push failed" }

  firebase deploy --only hosting --project saybon-3e3c2
  if ($LASTEXITCODE -ne 0) { throw "firebase deploy failed" }

  Write-Host "Done. Hard refresh once (Ctrl+Shift+R) and open French for Professionals, A0 lesson 2." -ForegroundColor Green
}
finally {
  Remove-Item Env:\ELEVENLABS_API_KEY -ErrorAction SilentlyContinue
}
