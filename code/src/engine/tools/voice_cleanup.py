#!/usr/bin/env python3
"""Optional voice cleanup tool (merged from voice-cleanup.skill).
Trim silent pauses and normalize spoken voice to target LUFS (default -16 LUFS, or -14 LUFS for YT/IG).

IMPORTANT: Do NOT run pause-trimming on a voiceover that already has a synced .srt file!
Trimming pauses shifts timestamps and breaks SRT sync. For voiceover + SRT, use:
  python3 src/engine/tools/transcribe.py prep <user_voice> public/<id>/voice.wav
which levels gain ONLY and preserves exact timing.

usage:
  python3 voice_cleanup.py <in.(wav|mp3|m4a)> <out.(mp3|wav)> [threshold_db=-50] [min_pause=0.3] [keep_pause=0.22] [target_lufs=-16]
"""
import os
import re
import subprocess
import sys


def trim_pauses(src, dst_wav, th=-50.0, minpause=0.3, keep=0.22, sr=44100):
    import numpy as np
    raw = subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-i', src, '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'],
        capture_output=True,
        check=True,
    ).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    w = int(sr * 0.01)
    n = len(x) // w
    db = 20 * np.log10(np.sqrt((x[:n * w].mean(1).reshape(n, w) ** 2).mean(1)) + 1e-9)
    quiet = db < th
    runs = []
    i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            runs.append((i, j))
            i = j
        else:
            i += 1
    fade = int(sr * 0.015)
    pieces = []
    pos = 0
    removed = 0
    cnt = 0
    for a, b in runs:
        s, e = a * w, b * w
        dur = (e - s) / sr
        if a == 0 or b == n:
            k = 0.15
        else:
            if dur < minpause:
                continue
            k = keep
        if dur <= k:
            continue
        if a == 0:
            cs, ce = 0, e - int(sr * k)
        elif b == n:
            cs, ce = s + int(sr * k), len(x)
        else:
            cs, ce = s + int(sr * k / 2), e - int(sr * k / 2)
        pieces.append((pos, cs))
        pos = ce
        removed += ce - cs
        cnt += 1
    pieces.append((pos, len(x)))
    out = []
    for idx, (s, e) in enumerate(pieces):
        seg = x[s:e].copy()
        if len(seg) == 0:
            continue
        f = min(fade, len(seg) // 2)
        r = np.linspace(0, 1, f, dtype=np.float32)[:, None]
        if idx > 0:
            seg[:f] *= r
        if idx < len(pieces) - 1:
            seg[-f:] *= r[::-1]
        out.append(seg)
    y = np.concatenate(out)
    print(f'shortened {cnt} pauses, removed {removed / sr:.1f}s: {len(x) / sr:.1f}s -> {len(y) / sr:.1f}s')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', dst_wav],
        input=y.tobytes(),
        check=True,
    )


def measure_lufs(wav_path):
    r = subprocess.run(
        ['ffmpeg', '-i', wav_path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True,
        text=True,
    )
    m = re.findall(r'I:\s*([-\d.]+)\s*LUFS', r.stderr)
    if not m:
        raise RuntimeError('Could not measure LUFS with ffmpeg ebur128')
    return float(m[-1])


def normalize_audio(src_wav, dst, target_lufs=-16.0):
    i_val = measure_lufs(src_wav)
    gain = (target_lufs - i_val) + 0.2
    af = f'highpass=f=70,volume={gain:.2f}dB,alimiter=limit=0.79:attack=5:release=50:level=disabled,aresample=44100'
    codec = ['-c:a', 'libmp3lame', '-q:a', '2'] if dst.lower().endswith('.mp3') else ['-c:a', 'pcm_s16le']
    os.makedirs(os.path.dirname(os.path.abspath(dst)) or '.', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src_wav, '-af', af, *codec, dst], check=True)
    final_i = measure_lufs(dst)
    print(f'gain applied {gain:+.2f} dB: {i_val:.1f} LUFS -> {final_i:.1f} LUFS ({dst})')


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    src = sys.argv[1]
    dst = sys.argv[2]
    th = float(sys.argv[3]) if len(sys.argv) > 3 else -50.0
    minpause = float(sys.argv[4]) if len(sys.argv) > 4 else 0.3
    keep = float(sys.argv[5]) if len(sys.argv) > 5 else 0.22
    target_lufs = float(sys.argv[6]) if len(sys.argv) > 6 else -16.0
    tmp_wav = dst + '.trimmed.tmp.wav'
    try:
        trim_pauses(src, tmp_wav, th, minpause, keep)
        normalize_audio(tmp_wav, dst, target_lufs)
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)
