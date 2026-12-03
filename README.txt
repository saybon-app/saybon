SAYBON — PROFESSIONAL A0 LESSON ROUTE FIX

This patch corrects the route that the live Professional lesson hub actually uses.
The previous patch updated /professional/lesson1.html but the hub continued to open
/levels/A0/tout-public/pro/lesson1.html, which was still the old standard lesson.

WHAT THIS PATCH DOES
1. In public/professional/hub.html, the A0 grouped item for core lessons 1 + 2 now
   opens /professional/lesson1.html with the selected field, pace, and return path.
2. The old /levels/A0/tout-public/pro/lesson1.html route becomes a silent redirect.
   It no longer renders or starts the old standard/toyish lesson player.
3. The dedicated Professional player returns to the Professional lesson hub.
4. Cache versions are bumped for lesson-engine-tp.js (v68) and scene-ui.js (sf8),
   so the browser requests the updated files rather than retaining the old player.
5. The Professional listen-step Skip handler explicitly advances exactly one step.
   Introduction Skip therefore opens the separate "Part 1 · Greetings" dialogue step.
6. Includes steps.json and all 56 referenced step MP3 files.

DESIGN
No layout, CSS, fonts, colors, backgrounds, images, or artwork are changed.

FILES
- public/professional/hub.html
- public/professional/lesson1.html
- public/levels/lesson-engine-tp.js
- public/levels/scene-paris/scene-ui.js
- public/levels/A0/tout-public/pro/lesson1.html
- public/assets/audio/professional/a0-l1/steps.json
- public/assets/audio/professional/a0-l1/steps/*.mp3

INSTALL
Extract this ZIP into C:\SayBon (the project root), preserving folder structure.
Review with git status before committing or deploying.
