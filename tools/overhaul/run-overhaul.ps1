# SayBon overhaul: one run. Scoreboard, convert scripts, record what is missing, cut the cards, commit, deploy, scoreboard again.
# Safe to run again and again: it only records lessons that are not up to date, and if credits run out it stops, deploys what is finished,
# and the next run carries on from there.
$ErrorActionPreference = "Continue"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot "..\.."))
Write-Host "`n=== 1. Where we are now ===" -ForegroundColor Cyan
node .\tools\overhaul\check.mjs | Select-String "DONE \d+"
Write-Host "`n=== 2. Converting the Professionals scripts ===" -ForegroundColor Cyan
node .\tools\overhaul\convert-pro.mjs
$secure = Read-Host "`nElevenLabs key (hidden), then Enter" -AsSecureString
$env:ELEVENLABS_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
if (-not $env:ELEVENLABS_API_KEY) { Write-Host "No key, so nothing was recorded." -ForegroundColor Yellow; exit 1 }
Write-Host "`n=== 3. Recording what is missing ===" -ForegroundColor Cyan
$stopped = $false
$ids = @(node .\tools\overhaul\check.mjs --stale) | Where-Object { $_ -match '^a[01]-l\d+$' }
Write-Host ("{0} lessons to record" -f $ids.Count)
foreach ($id in $ids) {
  Write-Host "`n--- $id ---" -ForegroundColor DarkCyan
  node .\tools\pro-audio\generate.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { [Console]::Beep(880,600); Write-Host "STOPPED at $id (credits or an error, see above). Everything before it is finished." -ForegroundColor Red; $stopped = $true; break }
  node .\tools\pro-audio\build-steps.mjs --lesson=$id
  if ($LASTEXITCODE -ne 0) { Write-Host "$id could not be cut into cards." -ForegroundColor Red; $stopped = $true; break }
}
node .\tools\pro-audio\make-ready.mjs
Write-Host "`n=== 4. Commit and deploy ===" -ForegroundColor Cyan
git add public tools
git commit -m "Overhaul: Professionals scripts in the new format, question voice, couplet pilot, scoreboard"
git push
$ok = $false
for ($i = 1; $i -le 4 -and -not $ok; $i++) { firebase deploy --only hosting; if ($LASTEXITCODE -eq 0) { $ok = $true } else { Write-Host "Deploy try $i failed, trying again..." -ForegroundColor Yellow; Start-Sleep 4 } }
Write-Host "`n=== 5. Where we are now ===" -ForegroundColor Cyan
node .\tools\overhaul\check.mjs | Out-Null
Get-Content .\tools\overhaul\STATUS.md | Select-Object -First 8
if ($stopped) { Write-Host "`nNot everything is recorded yet. Add credits and run the same command again: it carries on where it stopped." -ForegroundColor Yellow }
explorer /select,"$((Resolve-Path .\tools\overhaul\STATUS.md).Path)"
