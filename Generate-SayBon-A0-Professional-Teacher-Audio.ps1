# SayBon A0 Professional teacher-audio generator
# Windows PowerShell 5.1 compatible.
# Only asks for the ElevenLabs API key. Eryn and Eleven v4 are fixed below.
# The API key stays in memory and is never written to disk.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifest = Join-Path $root 'public\assets\audio\professional\a0-teacher-voice-lines.json'
$voiceName = 'Eryn'
$modelId = 'eleven_v4'
$outputFormat = 'mp3_44100_128'

function Get-ElevenLabsErrorDetail {
    param([System.Management.Automation.ErrorRecord]$Record)

    $detail = $Record.Exception.Message
    try {
        $response = $Record.Exception.Response
        if ($null -ne $response) {
            $stream = $response.GetResponseStream()
            if ($null -ne $stream) {
                $reader = New-Object System.IO.StreamReader($stream)
                try {
                    $bodyText = $reader.ReadToEnd()
                    if (-not [string]::IsNullOrWhiteSpace($bodyText)) {
                        $detail = $bodyText
                    }
                }
                finally {
                    $reader.Dispose()
                }
            }
        }
    }
    catch {
        # Preserve the original error if the response body cannot be read.
    }
    return $detail
}

function Resolve-ErynVoice {
    param([hashtable]$Headers)

    # The visible My Voices name is longer than "Eryn" (for example,
    # "Eryn - Friendly, AI Assistant, Custom..."). Match the name prefix,
    # not an exact whole-name equality.
    $allVoices = @()
    $nextPageToken = $null
    do {
        $searchUri = 'https://api.elevenlabs.io/v2/voices?search=Eryn&page_size=100'
        if (-not [string]::IsNullOrWhiteSpace([string]$nextPageToken)) {
            $searchUri += '&next_page_token=' + [Uri]::EscapeDataString([string]$nextPageToken)
        }
        try {
            $result = Invoke-RestMethod -Uri $searchUri -Method Get -Headers $Headers
        }
        catch {
            $detail = Get-ElevenLabsErrorDetail -Record $_
            throw ('Could not look up the SayBon teacher voice Eryn. Check that this API key has permission to read voices. ElevenLabs response: {0}' -f $detail)
        }

        if ($null -ne $result.voices) {
            $allVoices += @($result.voices)
        }
        $nextPageToken = $null
        if ($result.has_more -eq $true -and -not [string]::IsNullOrWhiteSpace([string]$result.next_page_token)) {
            $nextPageToken = [string]$result.next_page_token
        }
    } while ($null -ne $nextPageToken)

    $matches = @($allVoices | Where-Object {
        $_.name -and ($_.name.Trim() -match '^Eryn\b')
    })

    if ($matches.Count -eq 0) {
        $returnedNames = @($allVoices | ForEach-Object { [string]$_.name } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
        if ($returnedNames.Count -gt 0) {
            $nameList = ($returnedNames -join '; ')
            throw ('The API search returned voices, but none had a name beginning with Eryn. Returned names: {0}. Nothing has been generated.' -f $nameList)
        }
        throw 'The ElevenLabs API returned no matching voices for Eryn. Check that this API key belongs to the account shown in My Voices and has permission to read voices. Nothing has been generated.'
    }

    if ($matches.Count -gt 1) {
        $ownedMatches = @($matches | Where-Object { $_.is_owner -eq $true })
        if ($ownedMatches.Count -eq 1) {
            $matches = $ownedMatches
        }
        else {
            $matchNames = @($matches | ForEach-Object { [string]$_.name }) -join '; '
            throw ('More than one voice begins with Eryn: {0}. Rename the intended SayBon teacher voice to a unique name, then run this script again. Nothing has been generated.' -f $matchNames)
        }
    }

    if ([string]::IsNullOrWhiteSpace([string]$matches[0].voice_id)) {
        throw ('ElevenLabs found the voice {0} but did not return a Voice ID. Nothing has been generated.' -f $matches[0].name)
    }
    return $matches[0]
}

function Invoke-ElevenV4DialogueClip {
    param(
        [string]$Text,
        [string]$VoiceId,
        [string]$Destination,
        [hashtable]$Headers
    )

    # Eleven v4 is supported through Text to Dialogue, not the legacy
    # /v1/text-to-speech/{voice_id} endpoint.
    $uri = 'https://api.elevenlabs.io/v1/text-to-dialogue?output_format=' + [Uri]::EscapeDataString($outputFormat)
    $payload = @{
        inputs = @(
            @{
                text = $Text
                voice_id = $VoiceId
            }
        )
        model_id = $modelId
        settings = @{
            stability = 0.45
        }
    }

    $json = $payload | ConvertTo-Json -Depth 10 -Compress
    $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($json)

    try {
        Invoke-WebRequest -Uri $uri -Method Post -Headers $Headers -ContentType 'application/json; charset=utf-8' -Body $bodyBytes -OutFile $Destination -UseBasicParsing | Out-Null
        if (-not (Test-Path -LiteralPath $Destination)) {
            throw 'ElevenLabs returned no audio file.'
        }
        if ((Get-Item -LiteralPath $Destination).Length -lt 1000) {
            throw 'The generated audio file is unexpectedly small.'
        }
    }
    catch {
        $detail = Get-ElevenLabsErrorDetail -Record $_
        if (Test-Path -LiteralPath $Destination) {
            Remove-Item -LiteralPath $Destination -Force
        }
        throw $detail
    }
}

if (-not (Test-Path -LiteralPath $manifest)) {
    throw ('Teacher voice manifest not found: {0}. Extract the SayBon A0 Professional rebuild ZIP into C:\SayBon first.' -f $manifest)
}

$data = Get-Content -LiteralPath $manifest -Raw -Encoding UTF8 | ConvertFrom-Json
$lines = @($data.lines)
if ($lines.Count -eq 0) {
    throw 'The teacher voice manifest contains no narration lines.'
}

Write-Host ''
Write-Host 'SayBon Professional - Teacher Audio' -ForegroundColor Cyan
Write-Host 'Voice: Eryn | Model: Eleven v4' -ForegroundColor Cyan
Write-Host 'Enter your ElevenLabs API key. No Voice ID or model settings are required.' -ForegroundColor Gray

$secureKey = Read-Host 'ElevenLabs API key (input is hidden)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
try {
    $apiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}
if ([string]::IsNullOrWhiteSpace($apiKey)) {
    throw 'An ElevenLabs API key is required.'
}

$headers = @{ 'xi-api-key' = $apiKey }

try {
    Write-Host ''
    Write-Host 'Finding Eryn in your ElevenLabs voices...' -ForegroundColor Cyan
    $voice = Resolve-ErynVoice -Headers $headers
    Write-Host ('Found teacher voice: {0}' -f $voice.name) -ForegroundColor Green

    $pending = @()
    foreach ($line in $lines) {
        $folder = Join-Path $root ('public\assets\audio\professional\{0}\steps' -f $line.lesson)
        $destination = Join-Path $folder ($line.file + '.mp3')
        if ((Test-Path -LiteralPath $destination) -and (Get-Item -LiteralPath $destination).Length -ge 1000 -and -not [bool]$line.force) {
            continue
        }
        if (Test-Path -LiteralPath $destination) {
            Remove-Item -LiteralPath $destination -Force
        }
        $pending += [pscustomobject]@{
            Lesson = [string]$line.lesson
            File = [string]$line.file
            Text = [string]$line.text
            Folder = $folder
            Destination = $destination
        }
    }

    if ($pending.Count -eq 0) {
        Write-Host 'All teacher clips already exist. Nothing needs to be generated.' -ForegroundColor Green
        return
    }

    Write-Host ('Generating {0} missing teacher clips with Eleven v4...' -f $pending.Count) -ForegroundColor Cyan
    Write-Host 'The first clip is tested before the remaining clips are generated.' -ForegroundColor Gray

    $ok = 0
    $failed = @()
    $first = $true

    foreach ($item in $pending) {
        if (-not (Test-Path -LiteralPath $item.Folder)) {
            New-Item -ItemType Directory -Path $item.Folder -Force | Out-Null
        }

        if ($first) {
            $tempFile = Join-Path $env:TEMP ('SayBon-Eryn-v4-test-{0}.mp3' -f ([Guid]::NewGuid().ToString('N')))
            try {
                Invoke-ElevenV4DialogueClip -Text $item.Text -VoiceId ([string]$voice.voice_id) -Destination $tempFile -Headers $headers
                Move-Item -LiteralPath $tempFile -Destination $item.Destination -Force
                Write-Host ('OK    {0}\{1}.mp3 (test passed)' -f $item.Lesson, $item.File) -ForegroundColor Green
                $ok++
                $first = $false
            }
            catch {
                if (Test-Path -LiteralPath $tempFile) {
                    Remove-Item -LiteralPath $tempFile -Force
                }
                throw ('The first Eleven v4 test clip failed. No batch was started. ElevenLabs response: {0}' -f $_.Exception.Message)
            }
        }
        else {
            try {
                Invoke-ElevenV4DialogueClip -Text $item.Text -VoiceId ([string]$voice.voice_id) -Destination $item.Destination -Headers $headers
                Write-Host ('OK    {0}\{1}.mp3' -f $item.Lesson, $item.File) -ForegroundColor Green
                $ok++
            }
            catch {
                $failed += [pscustomobject]@{
                    Lesson = $item.Lesson
                    File = $item.File
                    Error = $_.Exception.Message
                }
                Write-Host ('FAIL  {0}\{1}.mp3 - {2}' -f $item.Lesson, $item.File, $_.Exception.Message) -ForegroundColor Red
            }
        }
    }

    Write-Host ''
    Write-Host ('Completed: {0} / {1} clips present or generated.' -f ($ok + ($lines.Count - $pending.Count)), $lines.Count) -ForegroundColor Cyan

    if ($failed.Count -gt 0) {
        Write-Host 'Some clips failed. Existing successful clips will be skipped when you rerun the script.' -ForegroundColor Yellow
        $failed | Format-Table -AutoSize
        throw 'Teacher audio generation was incomplete. Review the specific ElevenLabs error above and rerun after correcting it.'
    }

    Write-Host 'Teacher audio generation finished successfully.' -ForegroundColor Green
}
finally {
    $apiKey = $null
    $headers = $null
    $secureKey = $null
}

