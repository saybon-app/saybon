HIDE DELF FROM THE FRONT END (nothing deleted)

Copy these files over the matching ones in your project:
  public/dashboard/index.html     DELF Prep card commented out
  public/chat/index.html          DELF chat category (A1-B2 rooms) commented out
  public/chat/chat.js             delf room IDs commented out
  public/pricing.html             placeholder no longer mentions DELF
  public/features/invest/index.html   pitch line no longer mentions DELF

Left untouched on purpose: the whole /public/delf folder, every delf-*.js route
file, the DELF lines in server.js, and the course data. Nobody sees them, but
a person who types /delf/ into the address bar can still open it.

TO RESTORE LATER: search every file for DELF_HIDDEN and undo the comment.
For the two text edits, put the DELF wording back.

OPTIONAL, to also block the direct link: comment out the delf require lines in
server.js (around lines 260 to 273). Only do this if you want the routes fully off.
