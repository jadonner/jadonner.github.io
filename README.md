# Portfolio

An ink pine on a hanging scroll. It paints itself as you scroll down and folds back up as you scroll up. Plain HTML, CSS and JavaScript: open `index.html` to view it, and upload the folder to any web host to publish it.

## Editing
- **Interests, projects, skills and photos:** `content.js`. The tree grows one branch per interest and project, so adding or removing entries just works.
- **Songs in the corner player:** `music` in `content.js`, with the files in `music/`. The first song shows when the page opens and the rest go in the dropdown. Remove the entry to remove the player.
- **Opening line, section intros and contact links:** `index.html`.
- **Colors and spacing:** the variables at the top of `styles.css`.

## Adding photos
1. Put the full-size file in `photos/`.
2. Save a smaller copy, about 1600 pixels wide, in `photos/web/`. The slideshow uses this one, so the page stays quick.
3. Add a line to `photos` in `content.js` with `src` (full size), `web` (smaller copy), `caption` and `alt`.

File names must match exactly, including `.JPG` or `.jpg`, or the photo won't load on GitHub Pages. Any shape works, and 3:2 fills the frame.
