# Lists which teacher clips exist and writes audio\ready.json. Lessons whose clips are all there open for students; the rest wait.
$root = "C:\SayBon\public\delf\course\audio"
$o = [ordered]@{}
foreach ($v in "eryn", "mira") {
  $d = "$root\$v"
  $o[$v] = @(if (Test-Path $d) { Get-ChildItem $d -Filter *.mp3 | Where-Object { $_.Length -gt 1000 } | ForEach-Object { $_.BaseName } })
  Write-Host "$v : $($o[$v].Count) clips"
}
($o | ConvertTo-Json -Compress) | Set-Content "$root\ready.json" -Encoding UTF8
Write-Host "ready.json written."
