SAYBON PROFESSIONAL CONSISTENCY PATCH
======================================

Scope
-----
This patch updates the shared scenario lesson screen used by the Professional
scenario routes. It adds a real MediaRecorder capture/review flow while keeping
the existing scenario sequence, teacher audio, level pace, and completion logic.

Files
-----
public/professional/scenario/lesson.html
public/professional/scenario/lesson.js
public/professional/scenario/scen.css

What changes
------------
- Keeps the existing Professional background, glass panel, microphone and layout.
- Scenario learner turns now record actual audio with MediaRecorder.
- Recording stops on silence or at the existing per-turn time limit; the learner
  can also tap the microphone to stop manually.
- Shows an audio playback control after recording.
- Learner can record again or choose Use recording to continue.
- Recording status shows an elapsed timer.
- Recording data stays in the browser for immediate playback and is discarded
  when the learner continues. This patch does NOT upload audio or add automated
  pronunciation scoring to scenario turns.
- Existing lesson completion/progression logic is retained.

Install
-------
1. Back up your current C:\SayBon folder.
2. Extract this ZIP into C:\SayBon.
3. Allow the three files to overwrite their matching files.
4. Test on the staging/local site before deployment.

Important limitations
---------------------
- The original lesson engine is not modified; it already has its own recorder
  and scoring path.
- This patch standardizes the scenario recorder controls and visual treatment,
  but does not claim that scenario speech is scored. Automated scoring requires
  a separate speech-assessment integration and should be implemented only after
  confirming the desired scoring provider and behavior.
- Microphone access requires HTTPS (or localhost) and browser permission.
- No deployment, Git push, or server changes are included.
