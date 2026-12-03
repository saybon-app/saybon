SAYBON A0 PROFESSIONAL LESSONS 1–6 PATCH

INSTALL
1. Extract this ZIP into the root of your existing C:\SayBon project.
2. Allow the included files to overwrite matching files.
3. Keep your existing repository and all existing audio MP3 files.
4. Do not run an npm build. This is a static Firebase Hosting project.

CONTENTS
- Updated Professional lesson player and lesson engine files
- Professional A0 lesson pages and hub for Lessons 1–6
- Lesson step manifests for Lessons 3–6
- Personalization selector module
- Eryn teacher narration manifest and PowerShell audio generator

AUDIO NOTE
This patch ZIP does not contain the generated teacher MP3 files. It does not remove MP3s already in C:\SayBon. The teacher audio generator is included if audio needs to be generated again.

IMPLEMENTATION LIMITATION TO REVIEW BEFORE PRODUCTION
The current personalization implementation uses browser French speech synthesis for personalized complete answer sentences. It does not yet implement the later-requested behavior where Eryn models each complete sentence and browser speech is limited to the selected vocabulary word, nor does this patch add verified profession-specific word scoring from the remote pronunciation service. The remote Render assessment backend source was not included in the supplied code dump. Do not assume those two newer requirements are delivered by this patch.

DEPLOYMENT
After extracting into C:\SayBon, stage and commit the changed files, push the current Git branch, then deploy Firebase Hosting with:
firebase deploy --only hosting --project saybon-3e3c2
