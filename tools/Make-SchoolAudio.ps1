# Records every French for Schools clip with ElevenLabs (about 14,000 characters in all, A0 first).
# Run from the project folder:   .\tools\Make-SchoolAudio.ps1
# If your credits run out it stops and says so. Anything not recorded is spoken by the browser's French voice, so the lessons always work.
# Add credits and run it again: it never remakes a clip that exists. Option: -Voice "Eryn" (the teacher voice used elsewhere on SayBon).
param([string]$Voice = "Eryn")
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root "public\schools\audio"
New-Item -ItemType Directory -Force $out | Out-Null
$list = Get-Content (Join-Path $PSScriptRoot "school-audio-list.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$key = $env:ELEVENLABS_API_KEY
if (-not $key) {
  Write-Host "Paste your ElevenLabs key here (nothing is shown, nothing is saved):" -ForegroundColor Yellow
  $sec = Read-Host -AsSecureString
  $key = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
}
if (-not $key) { Write-Host "No key, nothing done." -ForegroundColor Red; return }
$h = @{ "xi-api-key" = $key.Trim() }
try { $sub = Invoke-RestMethod -Uri "https://api.elevenlabs.io/v1/user/subscription" -Headers $h; Write-Host ("Key accepted. Credits left: " + ([int]$sub.character_limit - [int]$sub.character_count)) -ForegroundColor Green } catch { Write-Host "ElevenLabs refused this key." -ForegroundColor Red; return }
$all = (Invoke-RestMethod -Uri ("https://api.elevenlabs.io/v2/voices?page_size=100") -Headers $h).voices
$v = $all | Where-Object { $_.name -like ($Voice + "*") } | Select-Object -First 1
if (-not $v) { Write-Host ("No voice starting with '" + $Voice + "' in this account. Your voices:") -ForegroundColor Red; $all | ForEach-Object { Write-Host ("  " + $_.name) }; return }
Write-Host ("Using voice: " + $v.name + "   Clips in the list: " + $list.Count)
function Save-Manifest { $ids = @(Get-ChildItem $out -Filter *.mp3 | Where-Object { $_.Length -gt 1000 } | ForEach-Object { $_.BaseName }); [IO.File]::WriteAllText((Join-Path $out "manifest.json"), (ConvertTo-Json -InputObject $ids -Compress), (New-Object Text.UTF8Encoding($false))) }
$models = @("eleven_v3", "eleven_multilingual_v2"); $mi = 0; $made = 0; $had = 0; $chars = 0; $stopped = $false
foreach ($c in $list) {
  $f = Join-Path $out ($c.id + ".mp3")
  if ((Test-Path $f) -and ((Get-Item $f).Length -gt 1000)) { $had++; continue }
  $tries = 0
  while ($true) {
    try {
      $b = @{ text = $c.text; model_id = $models[$mi]; voice_settings = @{ stability = 0.5; similarity_boost = 0.75 } } | ConvertTo-Json -Depth 4
      Invoke-WebRequest -Method Post -Uri ("https://api.elevenlabs.io/v1/text-to-speech/" + $v.voice_id + "?output_format=mp3_44100_128") -Headers ($h + @{ "Content-Type" = "application/json; charset=utf-8" }) -Body ([Text.Encoding]::UTF8.GetBytes($b)) -OutFile $f | Out-Null
      if ((Get-Item $f).Length -lt 1000) { Remove-Item $f -Force; throw "empty audio" }
      $made++; $chars += $c.text.Length
      if ($made % 25 -eq 0) { Write-Host ("Recorded " + $made + " clips so far"); Save-Manifest }
      Start-Sleep -Milliseconds 120
      break
    } catch {
      $code = 0; $msg = ""
      try { $code = [int]$_.Exception.Response.StatusCode; $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream()); $msg = $sr.ReadToEnd() } catch {}
      if (Test-Path $f) { Remove-Item $f -Force }
      if (($code -eq 400 -or $code -eq 404 -or $code -eq 422) -and $mi -lt ($models.Count - 1) -and $made -eq 0 -and $msg -notmatch "quota|credit") { $mi++; Write-Host ("Switching model to " + $models[$mi]); continue }
      if ($code -ge 500 -and $tries -lt 2) { $tries++; Start-Sleep -Seconds 3; continue }
      if ($code -eq 401 -or $code -eq 402 -or $code -eq 429 -or $msg -match "quota|credit|limit") { Write-Host ("STOPPED: ElevenLabs says your credits are finished (error " + $code + "). The rest will use the browser voice. Add credits and run this again to finish.") -ForegroundColor Yellow }
      else { Write-Host ("STOPPED: error " + $code + " " + $msg) -ForegroundColor Red }
      $stopped = $true; break
    }
  }
  if ($stopped) { break }
}
Save-Manifest
Write-Host ("Done. New clips: " + $made + " (" + $chars + " credits). Already had: " + $had + ". Total recorded: " + (@(Get-ChildItem $out -Filter *.mp3).Count) + " of " + $list.Count + ".") -ForegroundColor Green
explorer.exe /select,$out
