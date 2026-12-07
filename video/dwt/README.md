# Scotland digital waste tracking film

A 47-second social film for Scotland's digital waste tracking go-live on 1 January 2027: filing a receipt in
Fleetlix in five steps on the real job card, the free readiness check on fleetlix.com/scotland-dwt, and the
logo. Storyboard, mind-map and sources: [`STORYBOARD.md`](STORYBOARD.md). Screen captures:
[`capture/README.md`](capture/README.md).

```bash
python3 audio/soundtrack.py                 # the music → out/fleetlix-scotland-dwt-soundtrack.wav
node render.cjs                             # 9:16 → out/fleetlix-scotland-dwt-9x16-1080x1920.mp4 (30 fps)
node render.cjs --square                    # 1:1  → out/fleetlix-scotland-dwt-1x1-1080x1080.mp4
node render.cjs --stills 9,26.6,44 --dir out/stills    # check frames
```

Then mux the sound in and encode for social (as for `../pay`):

```bash
ffmpeg -i out/fleetlix-scotland-dwt-9x16-1080x1920.mp4 -i out/fleetlix-scotland-dwt-soundtrack.wav \
  -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart \
  out/fleetlix-scotland-dwt-9x16-social.mp4
```

Open `index.html` in a browser to scrub the film (add `?square` for the 1:1 frame). Everything on screen is a
pure function of time, so a preview and a render agree frame for frame. `out/` is not committed.
