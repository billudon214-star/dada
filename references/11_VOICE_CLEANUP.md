# Voice cleanup: trim pauses + normalize (optional)

> **Important rule:** Do **NOT** run pause trimming when the user provides a voiceover together with a pre-synced `.srt` file — trimming pauses shifts every timestamp and breaks `.srt` sync. When voiceover + `.srt` are given, use `python3 src/engine/tools/transcribe.py prep <user_file> public/<id>/voice.wav` (gain levelling only, length unchanged).
>
> Use this workflow **only** when the user explicitly asks to clean/trim pauses/boost volume on raw voice audio (before creating subtitles or without an `.srt`).

Default output: pauses shortened to about 0.22 s, loudness -16 LUFS (-14 LUFS option for YouTube/Instagram), peak under -1 dBFS, MP3 VBR (-q:a 2). Decode once, work in float WAV, and encode to MP3 only once at the end.

## One-command script (`src/engine/tools/voice_cleanup.py`)
```bash
python3 src/engine/tools/voice_cleanup.py input.mp3 out.mp3 -50 0.3 0.22 -16
```
Arguments: `<input> <output.(mp3|wav)> [threshold_db=-50] [min_pause=0.3] [keep_pause=0.22] [target_lufs=-16]`

## Manual steps
1. **Copy and inspect:** Copy the upload into a fresh work dir. Build a histogram of 20 ms frame levels (dB). Speech usually sits between -45 and -20 dB, and room noise or silence between -90 and -55 dB. Choose a silence threshold in the gap between them (-50 dB works well for typical recordings).
2. **Trim pauses:** Any quiet run of at least 0.3 s is shortened to 0.22 s (keeping half on each side). Silence at the start and end is cut down to 0.15 s. Each cut gets a 15 ms fade so there are no clicks.
3. **Normalize:** Measure with `ffmpeg -i trimmed.wav -af ebur128=peak=true -f null -` and read `I` (LUFS). Apply gain `target_lufs - I + 0.2` dB with `highpass=f=70` and `alimiter=limit=0.79:attack=5:release=50:level=disabled`, resampled to 44.1 kHz. Verify `I` is near target and true peak is below 0 dBFS.
4. **Deliver:** Send the cleaned audio with old and new duration, number of pauses shortened, gain applied, and final LUFS. Note that the result was checked with measurements rather than by listening. Offer -14 LUFS for YouTube or Instagram.
