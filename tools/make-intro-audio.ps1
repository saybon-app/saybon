# Records EVERY teacher line of the DELF lessons with ElevenLabs: Eryn (Tout Public + Foundations), Mira (Prim + Junior).
# Asks for your ElevenLabs key (hidden, never saved). Skips clips that already exist, so you can stop and run it again any time.
# When the credits run out it stops, beeps and tells you; paste a key from another account and it carries on.
$ErrorActionPreference = "Stop"
$root = "C:\SayBon\public\delf\course\audio"
$lines = Get-Content "C:\SayBon\tools\delf-lines.json" -Raw -Encoding UTF8 | ConvertFrom-Json
function Get-Key { $s = Read-Host "Paste your ElevenLabs API key" -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)) }
$key = Get-Key
$base = "https://api.elevenlabs.io/v1"
$h = @{ "xi-api-key" = $key }

$all = (Invoke-RestMethod -Uri "$base/voices" -Headers $h).voices
$ids = @{}
foreach ($n in "eryn", "mira") {
  $v = $all | Where-Object { $_.name -like "$n*" } | Select-Object -First 1
  if (-not $v) { Write-Host "Voice '$n' not found on this account. Voices you have:"; $all | ForEach-Object { Write-Host " -" $_.name }; exit 1 }
  $ids[$n] = $v.voice_id
}
$models = Invoke-RestMethod -Uri "$base/models" -Headers $h | Where-Object { $_.can_do_text_to_speech }
$m = $models | Where-Object { ($_.name + $_.model_id) -match "v4" } | Select-Object -First 1
if (-not $m) { $m = $models | Where-Object { $_.model_id -match "v3" } | Select-Object -First 1 }
if (-not $m) { $m = $models | Where-Object { $_.model_id -eq "eleven_multilingual_v2" } | Select-Object -First 1 }
Write-Host "Model: $($m.name) ($($m.model_id))"

$todo = @()
foreach ($vn in "eryn", "mira") {
  New-Item -ItemType Directory -Force -Path "$root\$vn" | Out-Null
  foreach ($x in $lines.$vn) { if (-not (Test-Path "$root\$vn\$($x.k).mp3")) { $todo += [pscustomobject]@{ v = $vn; k = $x.k; t = $x.t; m = $x.m } } }
}
$chars = ($todo | ForEach-Object { $_.t.Length } | Measure-Object -Sum).Sum
Write-Host "$($todo.Count) clips left to record, $chars characters."
if ($todo.Count -eq 0) { Write-Host "Everything is recorded."; exit 0 }
$sub = Invoke-RestMethod -Uri "$base/user/subscription" -Headers $h
Write-Host "This account has $($sub.character_limit - $sub.character_count) credits left."
if ((Read-Host "Start recording? (Y/N)") -notmatch "^[Yy]") { exit 0 }

$i = 0; $done = 0; $fails = 0
while ($i -lt $todo.Count) {
  $t = $todo[$i]
  $vs = @{ stability = 0.5; similarity_boost = 0.75 }
  if ($m.model_id -notmatch "v3|v4") { $vs.style = $(if ($t.m -eq "happy") { 0.4 } else { 0.25 }); $vs.use_speaker_boost = $true }
  $body = @{ text = $t.t; model_id = $m.model_id; voice_settings = $vs } | ConvertTo-Json -Depth 5
  $f = "$root\$($t.v)\$($t.k).mp3"
  try {
    Invoke-WebRequest -Method Post -Uri "$base/text-to-speech/$($ids[$t.v])?output_format=mp3_44100_64" -Headers $h -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes($body)) -OutFile "$f.part" | Out-Null
    Move-Item -Force "$f.part" $f; $i++; $done++; $fails = 0
    if ($done % 25 -eq 0) { Write-Host "$done recorded, $($todo.Count - $i) to go" }
  } catch {
    Remove-Item "$f.part" -ErrorAction SilentlyContinue
    $msg = "$($_.Exception.Message) $($_.ErrorDetails.Message)"
    if ($msg -match "quota_exceeded|exceeds your quota|insufficient_credits") {
      [console]::beep(900, 400); [console]::beep(700, 400)
      Write-Host ""; Write-Host "*** THIS ACCOUNT HAS RUN OUT OF CREDITS. $done clips recorded, $($todo.Count - $i) to go. ***" -ForegroundColor Red
      $new = Read-Host "Paste a key from an account with credits to carry on (or press Enter to stop; run the script again later)"
      if (-not $new) { break }
      $key = $new.Trim(); $h = @{ "xi-api-key" = $key }
      $v2 = (Invoke-RestMethod -Uri "$base/voices" -Headers $h).voices
      foreach ($n in "eryn", "mira") { $vv = $v2 | Where-Object { $_.name -like "$n*" } | Select-Object -First 1; if ($vv) { $ids[$n] = $vv.voice_id } else { Write-Host "That account has no voice called $n." -ForegroundColor Yellow } }
    } else {
      $fails++
      Write-Host "ElevenLabs said: $msg" -ForegroundColor Yellow
      if ($fails -ge 3) { Write-Host "Stopping after 3 errors in a row. Copy the yellow message above and send it to me." -ForegroundColor Red; break }
      Start-Sleep 4
    }
  }
}
Write-Host "Recorded $done clips this time."
& powershell -ExecutionPolicy Bypass -File "C:\SayBon\tools\refresh-ready.ps1"
explorer.exe /select,"$root\eryn"
