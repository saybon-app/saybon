SAYBON A0 PROFESSIONAL — NO-CHANGE ROUTING FIX

The uploaded SayBon project dump shows that the A0 Professional curriculum now uses
entries {pro:1} through {pro:6}. The main hub already supports those entries, but the
separate Lessons tab in public/professional/index.html still expected the older {r:[...]}
format. That caused the Lessons tab to calculate completion against a missing e.r array
and to build an invalid legacy lesson URL.

This patch updates only public/professional/index.html:
- Recognizes A0 {pro:n} entries when calculating completion/unlock state.
- Reads the same sbpro_a0_curriculum_v2_<uid> progress key written by the lesson player.
- Opens /professional/lesson1.html through /professional/lesson6.html with the selected
  field, pace and return-to-hub query parameters.
- Leaves lesson visuals, CSS, audio and the existing Professional lesson player untouched.

INSTALL
Extract this ZIP into C:\SayBon and allow the matching file to be overwritten.
Then commit, push and deploy Firebase Hosting. Do not run npm build.
