# SayBon A0 Professional Curriculum Rebuild (Lessons 1–6)

This patch rebuilds the A0 Professional sequence around the agreed paired curriculum:

1. Lesson 1 — Everyday greetings (existing lesson content and recorded audio retained)
2. Lesson 2 — Formal greetings (existing lesson content and recorded audio retained)
3. Lesson 3 — Everyday introductions
4. Lesson 4 — Formal introductions
5. Lesson 5 — Getting to know you in everyday French: where you live, country of origin, nationality and occupation
6. Lesson 6 — The formal/professional version of Lesson 5

## What is included

- A0 Professional hub rebuilt to show six sequential lessons, with the paired everyday/formal titles.
- Updated wrappers for Lessons 1 and 2, plus new dedicated wrappers for Lessons 3–6. All use the existing Professional card player.
- New step manifests for Lessons 3–6.
- Updated shared lesson engine and Professional card player to support French text-to-speech practice and on-card personalized selection cards.
- A country/nationality selector and searchable occupation selector displayed directly on the lesson card. The chosen French responses appear on that same card and are spoken automatically when the learner makes a selection. A replay control remains available.
- A city-entry card for residence. The learner enters their city and confirms it; SayBon then displays and speaks the French sentence.
- Country selection includes a masculine/feminine grammatical-form choice for nationality and occupation forms.
- The learner's city, country, grammatical form and occupation are saved locally and reused in Lesson 6.
- A fresh progress namespace for the rebuilt A0 Professional sequence, separate from the legacy A0 core-course progress.
- An ElevenLabs teacher narration manifest and a Windows PowerShell 5.1 generator. The generator asks locally for the teacher Voice ID, hidden API key, model and voice settings. The API key is not written to a file.

## How the audio works

- The main teacher instructions are generated as MP3s using the ElevenLabs Voice ID you enter.
- French example sentences and personalized country/occupation responses use the existing browser French speech helper (`public/professional/scenario/tts.js`) and available French voices on the learner's device. This avoids creating a separate French MP3 for every possible occupation or country.
- On country and occupation selection, the French answer appears on the same card and is spoken automatically. A replay control is available if the browser blocks the automatic playback or the learner wants to hear it again.
- Browser voice quality and availability vary by device. The lessons should be tested on Windows, Android and iOS before deployment.

## Install and create the teacher narration

1. Back up your current `C:\SayBon` project.
2. Extract this ZIP into `C:\SayBon`, preserving the folder structure and allowing the included files to overwrite their matching source files.
3. Open Windows PowerShell 5.1 and run:

   ```powershell
   cd C:\SayBon
   .\Generate-SayBon-A0-Professional-Teacher-Audio.ps1
   ```

4. Enter the main teacher's ElevenLabs Voice ID. Enter the API key at the hidden prompt; do not paste the key into chat or save it in a project file.
5. Accept the model and voice-setting defaults, or enter your preferred values. Type `YES` when asked to generate the teacher clips.
6. The script creates the required English teacher MP3s under `public\assets\audio\professional\a0-l3` through `a0-l6`. Existing generated clips are skipped rather than overwritten.

## Before deploying

- Confirm the generated teacher MP3 files exist in each new lesson's `steps` folder.
- Open the A0 Professional hub and test the six lessons in order.
- Verify the teacher instructions, Skip/Continue controls, card transitions, city entry, country/nationality selector, occupation selector, automatic French speech and replay controls.
- Test both saved selections and a fresh learner profile.
- Test on at least one Windows browser and one mobile device, because installed French speech voices differ between devices.

## Important notes

- This ZIP does not contain or replace the existing MP3 recordings for Lessons 1 and 2; those remain in your repository.
- This ZIP does not contain any ElevenLabs API key or Voice ID.
- The built-in country and occupation lists are searchable starter dictionaries, not a claim to include every country or every specialist job title. They can be expanded as SayBon's vocabulary catalogue grows.
- The learner's new A0 Professional completion and profile selections are stored locally per signed-in user/device. They do not automatically synchronize between different devices in this version.
- No deployment is performed by this package.
