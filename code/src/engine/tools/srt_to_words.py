#!/usr/bin/env python3
"""ENGINE tool: convert a pre-synced .srt subtitle file -> words.json (+ words.txt, words.meta.json) for timeline.py.

Fast SRT-first path: skips Whisper completely when the user already provides an .srt file with their voiceover.
Supports English, Hinglish (Roman Hindi), and Devanagari Hindi SRTs.

usage:
  python3 srt_to_words.py <captions.srt> <words.json> [--voice <voice.wav>]
    --voice : optional path to the levelled voice.wav; snaps multi-word boundaries inside each cue
              to quiet audio dips (energy >= 4 dB lower within +-0.10 s) for tighter word sync.

outputs:
  words.json      [{"w", "s", "e", "p"}...]
  words.txt       plain space-joined transcript
  words.meta.json {"source": "srt", "lang", "needs_roman", "cues", "words", "snapped_to_audio"}

Hindi / Devanagari SRT:
  If Devanagari or Urdu script is detected, next run:
    python3 src/engine/tools/roman_hindi.py draft <words.json> review.tsv
    # review/correct EVERY roman row in review.tsv
    python3 src/engine/tools/roman_hindi.py apply <words.json> review.tsv words_roman.json
"""
import json
import os
import re
import subprocess
import sys

DEVA = re.compile(r'[\u0900-\u097F]')
URDU = re.compile(r'[\u0600-\u06FF]')
TIME_RE = re.compile(
    r'(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})'
)
TAG_RE = re.compile(r'<[^>]+>|\{[^}]*\}')


def to_sec(h, m, s, ms):
    ms = ms.ljust(3, '0')[:3]
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def parse_srt(path):
    raw = open(path, 'r', encoding='utf-8-sig', errors='replace').read()
    raw = raw.replace('\r\n', '\n').replace('\r', '\n')
    blocks = re.split(r'\n\s*\n', raw.strip())
    cues = []
    for blk in blocks:
        lines = [ln.strip() for ln in blk.split('\n') if ln.strip()]
        if not lines:
            continue
        t_idx = next((i for i, ln in enumerate(lines) if '-->' in ln), None)
        if t_idx is None:
            continue
        m = TIME_RE.search(lines[t_idx])
        if not m:
            continue
        start = to_sec(*m.groups()[:4])
        end = to_sec(*m.groups()[4:])
        if end <= start:
            end = start + 0.05
        text_lines = lines[t_idx + 1:]
        text = ' '.join(text_lines)
        text = TAG_RE.sub('', text)
        text = re.sub(r'\s+', ' ', text).strip()
        # Keep spoken words; drop pure empty markers like [music] only if whole cue is bracketed
        if not text:
            continue
        if re.fullmatch(r'\[[^\]]+\]', text) or re.fullmatch(r'\([^)]+\)', text):
            continue
        cues.append((start, end, text))
    cues.sort(key=lambda c: (c[0], c[1]))
    return cues


def word_weight(w):
    """Estimate relative spoken duration for distributing cue time across words."""
    if DEVA.search(w):
        # Devanagari: count consonant/vowel letters, ignore combining marks slightly
        chars = [ch for ch in w if '\u0904' <= ch <= '\u0939' or '\u0958' <= ch <= '\u0961']
        return max(1.0, len(chars) * 1.1)
    k = re.sub(r'[^a-zA-Z0-9]', '', w).lower()
    if not k:
        return 0.6
    if k.isdigit():
        return max(1.2, len(k) * 0.9)
    # Latin/English/Hinglish: blend vowel groups (syllables) and char length
    syl = max(1, len(re.findall(r'[aeiouy]+', k)))
    return max(1.0, 0.55 * syl + 0.45 * (len(k) / 3.0))


def load_audio_db(wav_path):
    try:
        import numpy as np
        raw = subprocess.check_output(
            ['ffmpeg', '-v', 'error', '-i', wav_path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']
        )
        x = np.frombuffer(raw, np.float32)
        hop = 160  # 10 ms at 16 kHz
        n = len(x) // hop
        if n < 3:
            return None, None
        db = 20.0 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
        db = np.convolve(db, np.ones(3) / 3.0, 'same')
        return db, n
    except Exception:
        return None, None


def convert(srt_path, out_path, voice_path=None):
    cues = parse_srt(srt_path)
    if not cues:
        print(f'ERROR: no valid subtitle cues found in {srt_path}', file=sys.stderr)
        sys.exit(1)

    db, n_frames = (None, None)
    snapped = False
    if voice_path:
        db, n_frames = load_audio_db(voice_path)
        snapped = db is not None

    words = []
    for s, e, text in cues:
        toks = [t for t in text.split() if t.strip()]
        if not toks:
            continue

        # Optionally trim cue edge to voiced energy if audio is provided
        if db is not None:
            i0 = max(0, min(n_frames - 1, int(s * 100)))
            i1 = max(i0 + 1, min(n_frames, int(e * 100)))
            seg = db[i0:i1]
            voiced = [idx for idx, val in enumerate(seg) if val > -45.0]
            if voiced:
                ns = (i0 + voiced[0]) / 100.0
                ne = (i0 + voiced[-1] + 1) / 100.0
                if ne - ns >= 0.05:
                    s, e = ns, ne

        # Prevent overlap with previous word
        if words and s < words[-1]['e']:
            mid = round((words[-1]['e'] + s) / 2.0, 3)
            if mid > words[-1]['s'] + 0.02:
                words[-1]['e'] = mid
                s = max(s, mid)
            else:
                s = words[-1]['e']
        if e <= s:
            e = s + 0.05

        wts = [word_weight(t) for t in toks]
        total_w = sum(wts)
        bounds = [s]
        acc = 0.0
        for wt in wts:
            acc += wt
            bounds.append(s + (e - s) * (acc / total_w))

        # Snap inner word boundaries to quietest 10 ms frame within +-0.10 s
        if db is not None and len(toks) > 1:
            for k in range(1, len(toks)):
                lo = max(int((bounds[k] - 0.10) * 100), int((bounds[k - 1] + 0.06) * 100))
                hi = min(int((bounds[k] + 0.10) * 100), int((bounds[k + 1] - 0.06) * 100))
                lo = max(0, min(n_frames - 1, lo))
                hi = max(lo + 1, min(n_frames, hi))
                cur_idx = max(0, min(n_frames - 1, int(bounds[k] * 100)))
                seg = db[lo:hi]
                if len(seg):
                    j_rel = int(seg.argmin())
                    j = lo + j_rel
                    if db[j] < db[cur_idx] - 4.0:
                        bounds[k] = j / 100.0

        for k, tok in enumerate(toks):
            ws = round(bounds[k], 3)
            we = round(max(bounds[k + 1], ws + 0.02), 3)
            words.append({'w': tok, 's': ws, 'e': we, 'p': 1.0})

    joined = ' '.join(w['w'] for w in words)
    needs_roman = bool(DEVA.search(joined) or URDU.search(joined))
    lang = 'hi' if needs_roman else 'en'

    os.makedirs(os.path.dirname(os.path.abspath(out_path)) or '.', exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, indent=0)

    base = os.path.splitext(out_path)[0]
    with open(base + '.txt', 'w', encoding='utf-8') as f:
        f.write(joined + '\n')

    meta = {
        'source': 'srt',
        'lang': lang,
        'needs_roman': needs_roman,
        'cues': len(cues),
        'words': len(words),
        'snapped_to_audio': snapped,
        'low_conf': [],
        'script_fixes': [],
    }
    with open(base + '.meta.json', 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)

    status = 'NEEDS ROMAN HINDI -> run roman_hindi.py' if needs_roman else 'Latin letters ok'
    snap_msg = 'snapped to voice dips' if snapped else 'proportional cue timing'
    print(f'{len(cues)} cues -> {len(words)} words · {lang} · {status} · {snap_msg}')
    print(f'wrote {out_path}, {base}.txt, {base}.meta.json')


if __name__ == '__main__':
    args = sys.argv[1:]
    if len(args) < 2 or args[0] in ('-h', '--help'):
        print(__doc__)
        sys.exit(2)
    srt_file, out_file = args[0], args[1]
    voice_file = None
    if '--voice' in args:
        idx = args.index('--voice')
        if idx + 1 >= len(args):
            print('ERROR: --voice requires a path to voice.wav', file=sys.stderr)
            sys.exit(2)
        voice_file = args[idx + 1]
    convert(srt_file, out_file, voice_file)
