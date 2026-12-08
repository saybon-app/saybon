# SayBon greeting test: makes several takes of the QUESTION (rising) and the REPLY (sing-song) for four greetings,
# then opens a page where you pick a question + a reply and play them as a pair.
# Costs roughly 2,000 characters of ElevenLabs credits. Nothing here goes on the website.
# Run:  cd C:\SayBon ; powershell -ExecutionPolicy Bypass -File .\tools\Test-Greetings.ps1
$ErrorActionPreference = "Stop"
$root = if ($PSScriptRoot) { Split-Path $PSScriptRoot -Parent } else { "C:\SayBon" }
$out = Join-Path $root "tools\greeting-test"
New-Item -ItemType Directory -Force $out | Out-Null
Write-Host "Paste your ElevenLabs API key and press Enter (nothing will show):" -ForegroundColor Yellow
$sec = Read-Host -AsSecureString
$key = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)).Trim()
if (-not $key) { Write-Host "No key, nothing done." -ForegroundColor Red; return }
$h = @{ "xi-api-key" = $key }
function Api($path) { Invoke-RestMethod -Uri ("https://api.elevenlabs.io" + $path) -Headers $h }

# models: the newest (as the lessons use) plus multilingual v2, which understands "what came before"
$models = Api "/v1/models"
$mNew = ($models | Where-Object { ($_.name + $_.model_id) -match "v4" } | Select-Object -First 1)
if (-not $mNew) { $mNew = ($models | Where-Object { $_.model_id -match "v3" } | Select-Object -First 1) }
if (-not $mNew) { $mNew = ($models | Where-Object { $_.model_id -eq "eleven_multilingual_v2" } | Select-Object -First 1) }
$tags = ($mNew.model_id -match "v[3-9]")
Write-Host ("New model: " + $mNew.model_id + "   tags: " + $tags)

# voices: Eryn = teacher/reply, a man = the question (as in the dialogues)
$voices = (Api "/v1/voices").voices
$eryn = $voices | Where-Object { $_.name -match "^(Eryn|Erin)" } | Select-Object -First 1
if (-not $eryn) { Write-Host "No voice called Eryn in this account." -ForegroundColor Red; return }
$man = $null
foreach ($n in "Daniel","Adam","George","Josh","Antoni","Liam","Charlie","Brian","Callum","Chris") { $man = $voices | Where-Object { $_.name -like "$n*" } | Select-Object -First 1; if ($man) { break } }
if (-not $man) { $man = $voices | Where-Object { $_.labels.gender -eq "male" } | Select-Object -First 1 }
if (-not $man) { Write-Host "No male voice found in this account." -ForegroundColor Red; return }
Write-Host ("Question voice: " + $man.name + "   Reply voice: " + $eryn.name)

$words = @(
  @{ id = "bonjour";   w = "Bonjour";   hy = "Bon-jour" },
  @{ id = "bonsoir";   w = "Bonsoir";   hy = "Bon-soir" },
  @{ id = "salut";     w = "Salut";     hy = "Sa-lut" },
  @{ id = "aurevoir";  w = "Au revoir"; hy = "Au re-voir" }
)
# kind, code, label, model(new|v2), text pattern ({W} word, {H} hyphenated), previous_text
$recipes = @(
  @{ k="Q"; c="Q1"; l="Cheerful, questioning, rising";     m="new"; t="[cheerful, questioning, rising intonation] {W} ?" },
  @{ k="Q"; c="Q2"; l="Three question marks";               m="new"; t="{W} ???" },
  @{ k="Q"; c="Q3"; l="Curious";                            m="new"; t="[curious] {W} ?" },
  @{ k="Q"; c="Q4"; l="Multilingual v2, expressive";        m="v2";  t="{W} ?" },
  @{ k="A"; c="A1"; l="Warm (plain)";                       m="new"; t="[warm] {W}." },
  @{ k="A"; c="A2"; l="Melodic, rises then falls";          m="new"; t="[warm, cheerful, melodic, rising then gently falling] {W} !" },
  @{ k="A"; c="A3"; l="Hyphenated, sing-song";              m="new"; t="[cheerfully, sing-song] {H}." },
  @{ k="A"; c="A4"; l="Answering the question (v2 context)"; m="v2"; t="{W}."; prev="{W} ?" },
  @{ k="A"; c="A5"; l="Voice lifts then glides down";       m="new"; t="[softly, lightly, sing-song, the voice lifts then glides down] {W}." },
  @{ k="A"; c="A6"; l="Multilingual v2, very expressive";   m="v2";  t="{W} !" }
)

function Make($voiceId, $model, $text, $prev, $file) {
  if (Test-Path $file) { return }
  if ($model -eq "v2") { $mid = "eleven_multilingual_v2"; $vs = @{ stability = 0.35; similarity_boost = 0.8; style = 0.6; use_speaker_boost = $true } }
  else { $mid = $mNew.model_id; $vs = if ($tags) { @{ stability = 0.5 } } else { @{ stability = 0.45; similarity_boost = 0.8; style = 0.35; use_speaker_boost = $true } } }
  if (($model -eq "new") -and (-not $tags)) { $text = ($text -replace "\[[^\]]*\]\s*", "") }
  $b = @{ text = $text; model_id = $mid; voice_settings = $vs }
  if ($prev -and ($model -eq "v2")) { $b.previous_text = $prev }
  $json = $b | ConvertTo-Json -Depth 5
  Invoke-WebRequest -Method Post -Uri ("https://api.elevenlabs.io/v1/text-to-speech/" + $voiceId + "?output_format=mp3_44100_128") -Headers ($h + @{ "Content-Type" = "application/json; charset=utf-8" }) -Body ([Text.Encoding]::UTF8.GetBytes($json)) -OutFile $file | Out-Null
  if ((Get-Item $file).Length -lt 800) { Remove-Item $file -Force; throw "empty audio" }
}

$cards = ""
foreach ($wd in $words) {
  $opts = @{ Q = ""; A = "" }; $rows = ""
  foreach ($r in $recipes) {
    $text = $r.t.Replace("{W}", $wd.w).Replace("{H}", $wd.hy); $prev = if ($r.prev) { $r.prev.Replace("{W}", $wd.w) } else { $null }
    $vid = if ($r.k -eq "Q") { $man.voice_id } else { $eryn.voice_id }
    $file = Join-Path $out ($wd.id + "_" + $r.c + ".mp3")
    try { Make $vid $r.m $text $prev $file; Write-Host ("  made " + $wd.id + " " + $r.c) -ForegroundColor DarkGray }
    catch { Write-Host ("STOPPED at " + $wd.id + " " + $r.c + ": " + $_.Exception.Message) -ForegroundColor Red; return }
    $fn = [IO.Path]::GetFileName($file)
    $opts[$r.k] += "<option value='$fn'>$($r.c) - $($r.l)</option>"
    $rows += "<div class='row'><b>$($r.c)</b> <span>$($r.l)</span><audio controls preload='none' src='$fn'></audio><small>" + [Net.WebUtility]::HtmlEncode($text) + "</small></div>"
  }
  $cards += "<section><h2>" + $wd.w + "</h2><div class='pair'>Question <select class='q'>" + $opts.Q + "</select> Reply <select class='a'>" + $opts.A + "</select> <button class='go'>Play the pair</button></div>" + $rows + "</section>"
}
$page = @'
<!DOCTYPE html><html><head><meta charset="utf-8"><title>Greeting test</title><style>
body{font:14px/1.45 Segoe UI,Arial,sans-serif;background:#111418;color:#e8edf4;margin:0;padding:20px;max-width:900px}
h1{font-size:20px}h2{font-size:17px;margin:26px 0 8px;border-top:1px solid #2a2f37;padding-top:16px}
.pair{padding:10px;border:1px solid #2a2f37;border-radius:10px;margin-bottom:10px}select,button{font:inherit;background:#1d2128;color:#fff;border:1px solid #3a414c;border-radius:6px;padding:4px 8px}
.row{display:grid;grid-template-columns:34px 250px 260px 1fr;gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid #20242b}
.row span{color:#aab1bb}small{color:#7d8899}audio{height:30px;width:250px}</style></head><body>
<h1>Greeting test: question (rising) and reply (sing-song)</h1>
<p>Listen to each take. Then pick one question and one reply per greeting and press "Play the pair". Tell Claude the codes you like (for example "questions Q1, replies A3").</p>
'@ + $cards + @'
<script>
document.querySelectorAll('.go').forEach(function(b){b.onclick=function(){var p=b.parentNode,q=new Audio(p.querySelector('.q').value),a=new Audio(p.querySelector('.a').value);q.onended=function(){setTimeout(function(){a.play()},550)};q.play();};});
</script></body></html>
'@
$pf = Join-Path $out "listen.html"
[IO.File]::WriteAllText($pf, $page, (New-Object Text.UTF8Encoding($false)))
Write-Host "Done. Opening the listening page." -ForegroundColor Green
Start-Process $pf
explorer.exe /select,$pf
