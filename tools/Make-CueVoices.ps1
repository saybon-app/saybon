# Records the one "listen closely" line in Eryn's and Mira's voices (about 90 credits). Run from C:\SayBon:   .\tools\Make-CueVoices.ps1
# Asks for your ElevenLabs key (typed hidden, never saved). Existing files are skipped; delete them to re-record.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root "public\audio\cue"
New-Item -ItemType Directory -Force $out | Out-Null
$line = "Listen closely, then sound exactly like me."
Write-Host "Paste your ElevenLabs API key and press Enter (nothing will show):" -ForegroundColor Yellow
$sec = Read-Host -AsSecureString
$key = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
if (-not $key) { Write-Host "No key, nothing done." -ForegroundColor Red; return }
$h = @{ "xi-api-key" = $key.Trim() }
foreach ($n in "Eryn", "Mira") {
  $f = Join-Path $out ($n.ToLower() + ".mp3")
  if (Test-Path $f) { Write-Host "$n already recorded, skipping."; continue }
  $v = (Invoke-RestMethod -Uri ("https://api.elevenlabs.io/v2/voices?search=" + $n + "&page_size=50") -Headers $h).voices | Where-Object { $_.name -like "$n*" } | Select-Object -First 1
  if (-not $v) { Write-Host "No voice named $n in this ElevenLabs account." -ForegroundColor Red; return }
  $b = @{ text = "[warm] " + $line; model_id = "eleven_v4"; voice_settings = @{ stability = 0.5; similarity_boost = 0.75 } } | ConvertTo-Json -Depth 5
  try {
    Invoke-WebRequest -Method Post -Uri ("https://api.elevenlabs.io/v1/text-to-speech/" + $v.voice_id + "?output_format=mp3_44100_128") -Headers ($h + @{ "Content-Type" = "application/json; charset=utf-8" }) -Body ([Text.Encoding]::UTF8.GetBytes($b)) -OutFile $f | Out-Null
    if ((Get-Item $f).Length -lt 1000) { Remove-Item $f -Force; throw "empty audio" }
    Write-Host "Recorded $n." -ForegroundColor Green
  } catch { if (Test-Path $f) { Remove-Item $f -Force }; Write-Host ("STOPPED at " + $n + ": " + $_.Exception.Message) -ForegroundColor Red; return }
}
explorer.exe /select,$out
