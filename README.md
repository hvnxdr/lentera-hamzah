# Lentera Hamzah

A 56-second 3D animated short narrated in Bahasa Indonesia, built and rendered with [Baku](https://tympanus.net/codrops/discover/baku/) (headless Blender 5.3 + EEVEE) and assembled with `ffmpeg`.

![Final verification contact sheet](final_check.png)

## Story

The power goes out in a kampung. Hamzah — the strongest, most buffed 7-year-old in the village — has a secret: he's afraid of the dark. Remembering his grandmother (Nenek) alone at the end of the road, he lights his small lantern and steps out into the night, inspiring his neighbours to light their own lamps along the way.

## Project structure

- `look.js`, `rig_part.js`, `anim_part.js`, `sheet_part.js` — procedural 3D characters, kampung set, lighting, and keyframe animation
- `build.py` — assembles `film.js` and `sheet.js`
- `go.sh` — builds `film.blend` via Baku
- `render_final.sh` — renders the 672-frame sequence (960×540, 12 fps), scans for artifact pixels, and encodes `lentera-hamzah_final.mp4` with audio and subtitles
- `audio/` — Indonesian narration clips (`n1.mp3`–`n6.mp3`), `mix.py` (music/SFX synthesizer & mixer), and `mix_el.wav`
- `subs.py`, `subs.ass` — Bahasa Indonesia subtitles and title card
- `lentera-hamzah_final.mp4` — rendered 56-second short

## Rebuilding & rendering

```bash
bash go.sh           # builds film.blend
bash render_final.sh # renders frames and encodes lentera-hamzah_final.mp4
```
