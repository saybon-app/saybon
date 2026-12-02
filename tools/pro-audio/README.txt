FRENCH FOR PROFESSIONALS - A0 LESSON 1 - ELEVENLABS AUDIO

What it does
  Reads a0-l1.script.txt (your lesson script with performance tags added),
  asks ElevenLabs to speak every line, puts the right silence after each line
  (learner repeat gaps, a long gap for "try the whole conversation"), and joins
  it all into one lesson MP3 plus a manifest with the timing of every line.

Your key
  run.ps1 asks for your ElevenLabs key each time (what you type is hidden). It is kept for that
  PowerShell window only and is never saved in a file.
  Running generate.mjs directly instead? Set $env:ELEVENLABS_API_KEY = "your-key" first.

Commands (run from the project folder)
  node tools\pro-audio\generate.mjs --dry       no cost: counts lines and characters
  node tools\pro-audio\generate.mjs --preview   makes only the welcome intro, to listen first
                                                 -> tools\pro-audio\out\preview.mp3
  node tools\pro-audio\generate.mjs             the full lesson
                                                 -> public\assets\audio\professional\a0-l1\
  tools\pro-audio\run.ps1 -Preview              asks for the key, makes only the intro, no git or deploy
  tools\pro-audio\run.ps1                       asks for the key, makes the full lesson, then git + deploy

Output
  lesson.mp3      the whole lesson, one file
  manifest.json   sections and every line with start/end time and learner-pause length

Saved clips
  Every finished line is kept in tools\pro-audio\cache (not committed). Run it again after
  editing the script and only the changed lines are made and paid for.

Settings (optional, set as environment variables before running)
  ELEVENLABS_VOICE      teacher voice name or id        (default: Eryn)
  ELEVENLABS_VOICE_B    second voice for the two-person dialogues (default: same as teacher)
  ELEVENLABS_MODEL      force a model id, e.g. eleven_v3
  ELEVENLABS_STABILITY  v3 only: 0 = Creative (most expressive), 0.5 = Natural (default), 1 = Robust
  ELEVENLABS_TAGS       off = remove the [tags] (needed if a model reads them out loud)

Tags
  [warm] [excited] [chuckles] [proud] and so on tell an ElevenLabs v3 voice how to deliver the line.
  They only work on v3-family models. On any other model the generator removes them automatically.
