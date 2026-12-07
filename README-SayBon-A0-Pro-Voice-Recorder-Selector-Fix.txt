SAYBON — A0 PROFESSIONAL VOICE, RECORDING AND SELECTOR FIX

Target: A0 Professional Lessons 5 and 6 (Everyday / Formal: residence, origin,
nationality and occupation), using the existing shared Professional lesson player.

WHAT THIS PATCH CHANGES
1. Fixed French drill prompts in Lessons 5 and 6 are assigned Eryn ElevenLabs MP3s.
   The included voice manifest adds the required clips. Run the included generator
   once after extraction; it uses the existing saved Eryn voice and Eleven v4.
2. Removes the city/residence selector from both lessons. The residence question
   remains a normal speaking drill. The conversation uses Accra as a fixed example.
3. Keeps the country + grammatical-form selector and profession selector.
4. Removes the residence teacher narration that told learners to enter/change a city.
5. Removes the misleading resume/"where you left off" behavior for Lessons 5 and 6;
   those lessons always open at their first step.
6. Removes 0.78 playback-rate overrides and raises browser fallback speech from 0.65
   to a normal 0.98 rate. Recorded Eryn MP3s play at their natural generated speed.
7. Professional automatic recording now starts shortly after the teacher finishes,
   detects actual microphone speech, and stops after about 720 ms of silence. It has
   a 5-second no-speech timeout and a 15-second safety cap. If no voice is detected,
   it displays "I couldn't hear you" with Try Again and Continue; it does not send
   an empty recording for scoring.

VOICE SCOPE
The fixed French drill prompts are recorded with Eryn. Personalised sentences that
contain a learner-selected country or occupation remain browser French TTS because
they are generated dynamically from the learner's selection. Browser fallback is
set to a normal rate; it is not represented as Eryn audio.

INSTALL
Extract this ZIP into C:\SayBon (project root), preserving folder structure and
allowing the matching files to be overwritten. Then run:

  .\Generate-SayBon-A0-Professional-Teacher-Audio.ps1

The script asks for the ElevenLabs API key using a hidden prompt. It finds the saved
Eryn voice automatically and generates only missing clips. Wait for successful
completion before staging and deploying. Do not run npm build.

DEPLOY
Review `git status`, then stage the listed public files and generated L5/L6 step MP3s.
The PowerShell deployment command is supplied separately in the ChatGPT response.
