# SUNO

## Folder
```
suno/
  index.html   style.css   app.js     <- multi-file version (uses audio/ folder)
  suno-single-file.html               <- one file, audio embedded, works anywhere
  audio/       <- the 15 original recordings
  images/      <- the 15 instrument pictures
  GAME_LINK.txt                       <- online game link
```

## Run locally
Double-click `index.html` (or `suno-single-file.html`). If your browser blocks audio
from local files, run in this folder: `python3 -m http.server 8000`
and open http://localhost:8000

Online link: https://claude.ai/artifact/VNmqQ7iaDXMTsELX5UkxbS

## Replace a recording
Put the new file in `audio/`, then edit that sound's entry in `AUDIO_LIBRARY` at the top of `app.js`.
