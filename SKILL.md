---
name: "ricks-clips"
description: "Unified Ricks-clips + Voice Cleanup studio — turn a user's voiceover + .srt subtitle file (or voiceover alone, English or Hindi/Hinglish) straight into a viral-style 2D-character / 3D-world animated short (1080x1920, 30 fps, YouTube Shorts / Reels / TikTok) using Three.js and Remotion. Instantly uses a provided .srt via srt_to_words.py (no Whisper needed), auto-converts Devanagari Hindi to Roman Hindi, adds frame-synced 30% SFX, runs stability/framing/logic gates, and renders the final MP4. Also includes optional raw-voice cleanup (pause trimming + -16 LUFS normalization) when requested without an .srt."
---

# Ricks-clips (Unified Voiceover + SRT Studio)

A complete, ready-to-run animated-shorts studio combining **ricks-clips** (2D characters in 3D worlds, Three.js + Remotion, 20+ Indian & Western characters, grocery/downtown/Azamgarh sets, camera grammar, logic/framing/stability checkers, SFX pipeline) and **voice-cleanup** (optional pause trimming + -16 LUFS normalization for raw voice audio).

## Fast-Start: Voiceover + `.srt` Given → Build Immediately
When the user uploads a **voiceover audio file + `.srt` file**, do **NOT** run Whisper, do **NOT** trim pauses, and do **NOT** ask setup questions. Start building the video straight away in one continuous pipeline:

1. **Level voice (gain only, timing untouched):**
   ```bash
   python3 src/engine/tools/transcribe.py prep <user_audio> public/<id>/voice.wav
   ```
   Confirm duration is unchanged (within 0.03 s).
2. **Convert `.srt` → `words.json` (snapped to voice energy dips):**
   ```bash
   python3 src/engine/tools/srt_to_words.py <user.srt> src/videos/<id>/source/words.json --voice public/<id>/voice.wav
   ```
   - Supports English, Hinglish (Roman Hindi), and Devanagari Hindi `.srt` files.
   - If `words.meta.json` reports `"needs_roman": true` (Devanagari/Urdu detected):
     ```bash
     python3 src/engine/tools/roman_hindi.py draft src/videos/<id>/source/words.json src/videos/<id>/source/review.tsv
     # Review and polish EVERY roman row (casual Hinglish, English words in English spelling, digits as numbers)
     python3 src/engine/tools/roman_hindi.py apply src/videos/<id>/source/words.json src/videos/<id>/source/review.tsv src/videos/<id>/source/words_roman.json
     ```
3. **Plan beats & build `timeline.ts`:**
   - Copy `words.txt` (or `words_roman.txt`) into `src/videos/<id>/source/script.txt` and insert `[shot]` markers at every story beat (no retyping words).
   - Run:
     ```bash
     python3 src/engine/tools/timeline.py src/videos/<id>/source/script.txt <words.json|words_roman.json> public/<id>/voice.wav src/videos/<id>/timeline.ts
     ```
4. **Build scene, camera, and SFX:**
   - Copy `src/videos/_template` (or `01_example`) to `src/videos/<id>/` (use `02_mritak` as the worked Hindi/India reference).
   - Set `AUDIO.voice = '<id>/voice.wav'` in `set.tsx`.
   - Reuse matching characters and sets (`kits/india` + Indian cast for India stories; `kits/grocery` / `kits/downtown` for 1930s US stories; build missing sets/props in the same flat-toon + dark-ink-outline + white-ball-head style).
   - Write `stage.ts`, `takes.ts`, `look.ts` (`STORE_FX = false` outside the grocery store), and `sfx.ts` (sparse, ~1 cue every 2–3 s, locked to visible action frames).
5. **Run all gates → render → verify → deliver MP4:**
   - Run `gates.ts` (logic, framing, stability, captions, SFX) and fix every failure before rendering.
   - Render 1080×1920 at 30 fps in Lite light with `tools/render_frames.py` (resumable two-worker JPEG sequence).
   - Mix SFX at 30 % of voice RMS with `tools/sfx_dump.ts` + `tools/mix_sfx.py` (voice untouched).
   - Assemble with `tools/assemble.py`, run `tools/final_check.py`, inspect contact sheets, and deliver the finished MP4.

## Saved defaults: don't ask, just build
The user has already made these choices. Do not ask about them again. Say in one line which defaults you used.
- **Voice = master, untouched (when `.srt` or finished voiceover is given).** No trimming, pause removal, speed change, re-ordering or denoising. Only gain levelling (`transcribe.py prep`). If the user explicitly asks to clean/trim pauses on a **raw** recording *without* a synced `.srt`, use `tools/voice_cleanup.py` (see `references/11_VOICE_CLEANUP.md`).
- **Story = the voiceover / SRT.** Plan beats straight from the transcript and go directly to the shot plan; no script questions. For India, reuse `kits/india` (Azamgarh town row, tehsil office, record room, field, award hall) and the Indian cast (`lalbihari`, `chacha`, `babu`, `patni`, `gramin1`-`gramin6`; `kurta` / `saree` outfits). Never draw real politicians or real public figures; show them through posters, ballots, or text.
- **Captions:** Hindi voice/SRT → Roman Hindi (as people type it in comments, numbers as digits); English voice/SRT → English. House style unchanged (1–3 words, lowercase, white heavy font + black outline, centred at ~70 % height, hard swap, word-synced).
- **Render:** in the cloud sandbox, final 1080×1920 at 30 fps, with `tools/render_frames.py` (do not offer `render.command` unless user asks to render locally).
- **Light:** Lite.
- **Sound effects:** each cue at **30 % of the voiceover's level** (SFX active RMS = 0.30 × voice active RMS, done by `tools/mix_sfx.py`). Sparse: about one every 2–3 s (roughly 30–40 in a 90 s video). Every cue starts on the **exact frame its action appears on screen** — never from the spoken word alone. Whooshes only on scene cuts (start 0.12 s before the cut). No sound over anything invisible.
- **SFX changes after delivery:** never re-render the video. Edit `sfx.ts`, run `tools/sfx_dump.ts` and `tools/mix_sfx.py`, mux the new audio onto the existing video stream (`ffmpeg -i old.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k`), and re-run `final_check.py`.
- **Deliver** the MP4 once final checks pass, with a short summary and one natural next step.

## Fallback when NO `.srt` is provided
- If `huggingface.co` works: use `tools/transcribe.py words public/<id>/voice.wav words.json [--script user_script.txt]`.
- If `huggingface.co` is blocked: use `tools/asr_sherpa.py` (sherpa-onnx + Whisper medium from GitHub releases) → `phrases.tsv` → `tools/align_phrases.py` → `words.json`. Example: `videos/02_mritak/source/`.

## Sandbox recipes (engine v3, learned on `videos/02_mritak`)
- **Rendering survives restarts:** `tools/render_frames.py` renders a JPEG image sequence in resumable sub-chunks, because the sandbox can restart and kill long jobs. Run two workers on separate frame ranges, keep the bundle outside `/tmp`, and poll in the foreground (`sleep` ≤ 9.5 min). Expect about 2.6 s per frame per worker at 1080×1920 (~70 min for a 90 s video with two workers). Then `tools/sfx_dump.ts` + `tools/mix_sfx.py` for the audio and `tools/assemble.py` for the MP4.
- **Before rendering:** no coplanar faces in new sets (z-fighting shows up as SHIMMER on doors and plinths). Every cached canvas texture's cache key must include every state it draws (e.g. a stamp that appears later), or the change never shows up in a continuous render. Map stage scenes from `shotAt(f).name`, not from your own second marks, so scene and camera switch on the same frame. Stories outside the grocery store set `STORE_FX = false` in `look.ts`. A stage extra `'sepia'` tints a flashback.
- **final_check SHIMMER** on walking or waving limbs is motion, not a glitch. Look at the frames before re-rendering anything.

## What is inside
| Folder / File | What | Read it when |
|---|---|---|
| `references/01_WORKFLOW.md` | The 4-step method + versions, render, checks | Always first |
| `references/02_STORY_FORMULA.md` | Hook, story arc, details, ending, captions, sound | Writing a script (no voiceover) |
| `references/03_CAMERA_GRAMMAR.md` | Measured camera rules (push-ins, travel instead of cutting, framing) | Planning shots |
| `references/04_SHAPE_GUIDE.md` | Character shapes, proportions, line weight | Building/editing characters |
| `references/05_AGENT_TEAM.md` | Ready prompts for the agent team, the director and the judge | Improving a version |
| `references/06_CHECKS.md` | Logic + framing checklists and hard gates | Before every render |
| `references/07_BASIC_LIGHT.md` | Simple light rules | Lighting a scene |
| `references/08_PREMIUM_LIGHT.md` | Premium light: measure → compare → prompt, Lite / Full tiers | Making it look premium |
| `references/09_VOICEOVER_CAPTIONS_SFX.md` | Voiceover + SRT → word timings → captions (EN / Roman Hindi) → SFX at 20–30 % | Always when animating audio |
| `references/10_STABILITY.md` | Smooth, glitch-free animation: build rules, stability gates, final check | Before every render & delivery |
| `references/11_VOICE_CLEANUP.md` | Optional raw-voice cleanup (trim silent pauses + -16 / -14 LUFS) | Only when asked to clean raw audio (no synced SRT) |
| `library/characters/` | 20+ characters (JSON + description) | Casting |
| `library/environments/` | Grocery store, workshop, downtown street, cars, props, base palette | Building the set |
| `code/src/engine/kits/india` + `code/src/videos/02_mritak` | Azamgarh (India) set, Indian cast, worked Hindi-voiceover video | India stories or Hindi reference |
| `code/src/engine/tools/srt_to_words.py` | **NEW:** Fast `.srt` → `words.json` (+ audio-dip snapping, Devanagari detect) | Every voiceover + SRT project |
| `code/src/engine/tools/voice_cleanup.py` | **NEW:** Merged `voice-cleanup.skill` script (trim pauses + normalize) | Raw audio cleanup only |
| `code/` | Full mini studio (rig, sets, camera, checkers, Lite/Full render, SFX, tools) | Building the video — see `code/CODE_README.md` |