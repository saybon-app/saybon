# SayBon - French for Professionals - A0 Lesson 1, rebuilt from the script.
#   - Same page, same cards, same recorders. No subtitles.
#   - Part headings on every card; the conversations are played; every repetition from the script is kept.
#   - Dialogues voiced by TWO voices: Eryn (speaker A) and a male voice (speaker B). Greetings as question and answer.
#   - A Restart button on the card (bottom left) starts the whole lesson again from wherever you are.
# Asks for your ElevenLabs key (hidden, kept in this window only, never saved), makes the audio with model v4,
# cuts it into the lesson's steps, then git commit + push + Firebase deploy.
# Lines that did not change are reused from tools\pro-audio\cache, so only the changed lines cost credits.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

# 1. the lesson player change first: it costs nothing and stops here if the page files are not as expected
node tools\pro-audio\apply-pro-player.mjs
if ($LASTEXITCODE -ne 0) { throw "Could not update the lesson page. Nothing was generated, pushed or deployed." }

# 2. the key
$secure = Read-Host "Paste your ElevenLabs API key (what you type is hidden), then press Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$plain = $plain.Trim()
if (-not $plain) { Write-Host "No key entered, so nothing was done." -ForegroundColor Yellow; exit 1 }
$env:ELEVENLABS_API_KEY = $plain
$plain = $null

try {
  node tools\pro-audio\generate.mjs
  if ($LASTEXITCODE -ne 0) { throw "The audio step did not finish. Nothing was pushed or deployed." }

  node tools\pro-audio\build-steps.mjs
  if ($LASTEXITCODE -ne 0) { throw "Cutting the lesson steps failed. Nothing was pushed or deployed." }

  git add -A public tools
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -m "Pro A0 lesson 1: rebuilt from the script (parts, conversations, repetitions), two voices, restart button" }
  git push origin main
  if ($LASTEXITCODE -ne 0) { throw "git push failed" }

  firebase deploy --only hosting --project saybon-3e3c2
  if ($LASTEXITCODE -ne 0) { throw "firebase deploy failed" }

  Write-Host "Done. Hard refresh once (Ctrl+Shift+R) and open French for Professionals, A0 lesson 1." -ForegroundColor Green
}
finally {
  Remove-Item Env:\ELEVENLABS_API_KEY -ErrorAction SilentlyContinue
}
