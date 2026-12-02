#!/usr/bin/env python3
"""Build a native-rate, original narration/music/effects mix and aligned phrase cues.

Voice clips were generated for this project using the user's previously selected
Voice Sample 1 (voice-01). PocketSphinx estimates word times against the exact
script; they still require a human caption-sync and listening check.
"""
from pathlib import Path
import json
import math
import re
import subprocess
import wave

import imageio_ffmpeg
import numpy as np
from pocketsphinx import Decoder

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'audio' / 'generated'
OUT.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000

# Each group is a complete, meaningful phrase, not a word-by-word display.
SPEECH = [
 ('01-hook.mp3', "scared your heart is already racing here's why", [('Scared?',1),("Your heart is already racing",5),("— here's why.",2)]),
 ('02-crash.mp3', 'a sudden crash he freezes', [('A sudden crash.',3),('He freezes.',2)]),
 ('03-amygdala.mp3', "his brain's amygdala sounds the alarm", [("His brain's amygdala",3),('sounds the alarm.',3)]),
 ('04-adrenaline.mp3', 'that signal helps trigger the release of adrenaline', [('That signal helps trigger',4),('the release of adrenaline.',4)]),
 ('05-heart.mp3', 'now his heart beats faster and harder', [('Now his heart beats',4),('faster and harder.',3)]),
 ('06-blood.mp3', 'more blood is sent toward his muscles ready for action', [('More blood is sent',4),('toward his muscles,',3),('ready for action.',3)]),
 ('07-breath.mp3', 'his breathing quickens his hands might shake too', [('His breathing quickens.',3),('His hands might shake, too.',5)]),
 ('08-book.mp3', "but wait it's only a book falling", [('But wait —',2),("it's only a book falling.",5)]),
 ('09-relief.mp3', "he's safe the alarm eases and his heart gradually slows", [("He's safe.",2),('The alarm eases,',3),('and his heart gradually slows',5)]),
 ('10-next.mp3', "next what happens inside you when you don't sleep", [('Next:',1),('What happens inside you',4),("when you don't sleep?",4)]),
]
GAPS = [.30, .35, .32, .34, .30, .32, .38, .38, .55, 0.]


def decode(file):
    raw = subprocess.check_output([FF, '-v', 'error', '-i', str(file), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    audio = np.frombuffer(raw, dtype='<f4').copy()
    # Remove only quiet padding; do not change the speech rate.
    block = SR // 100
    rms = np.sqrt(np.mean(audio[:len(audio)//block*block].reshape(-1, block)**2, axis=1))
    active = np.flatnonzero(rms > 10**(-45/20))
    if not len(active):
        raise RuntimeError(f'No speech signal in {file}')
    first = max(0, int(active[0] * block - .04 * SR))
    last = min(len(audio), int((active[-1] + 1) * block + .08 * SR))
    speech = audio[first:last].astype(np.float64)
    level = np.sqrt(np.mean(speech**2))
    gain = min((10**(-21/20)) / max(level, 1e-8), .82 / max(float(np.max(np.abs(speech))), 1e-8))
    return speech * gain, first / SR, float(gain)


def align(file, transcript, gain, trim):
    # Feed the *untrimmed* source to the acoustic decoder so its start/end
    # silence model stays intact; translate the result into the trimmed clip.
    raw = subprocess.check_output([FF, '-v', 'error', '-i', str(file), '-af', f'volume={gain}', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'])
    decoder = Decoder(loglevel='ERROR')
    decoder.set_align_text(transcript)
    decoder.start_utt(); decoder.process_raw(raw, full_utt=True); decoder.end_utt()
    words = []
    for item in decoder.seg() or []:
        if item.word.startswith('<'):
            continue
        words.append({'word': re.sub(r'\(\d+\)$', '', item.word), 'start': max(0, item.start_frame/100-trim), 'end': max(0, (item.end_frame+1)/100-trim)})
    if len(words) != len(transcript.split()):
        raise RuntimeError(f'Alignment did not cover {transcript!r}: {words}')
    return words


def write_wav(file, data):
    data = np.clip(data, -1, 1)
    if data.ndim == 1:
        data = np.column_stack([data, data])
    with wave.open(str(file), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.round(data * 32767).astype('<i2').tobytes())

clips, current = [], .12
all_words, captions = [], []
for i, (name, transcript, groups) in enumerate(SPEECH):
    x, trim, gain = decode(ROOT / 'assets' / 'voice-raw' / name)
    aligned = align(ROOT / 'assets' / 'voice-raw' / name, transcript, gain, trim)
    clip = {'id': i+1, 'source': name, 'start': round(current, 3), 'end': round(current + len(x)/SR, 3),
            'source_trim_start': round(trim, 3), 'gain_db': round(20 * math.log10(gain), 2)}
    clips.append((clip, x))
    offset = 0
    local_cues = []
    for text, n in groups:
        begin, end = aligned[offset], aligned[offset+n-1]
        local_cues.append({'start': max(current, current + begin['start'] - .05), 'end': current + end['end'] + .12, 'text': text})
        offset += n
    if offset != len(aligned):
        raise RuntimeError('Group words do not match the fixed transcript')
    for j in range(len(local_cues)-1):
        local_cues[j]['end'] = min(local_cues[j]['end'], local_cues[j+1]['start'])
    for cue in local_cues:
        captions.append({**cue, 'start': round(cue['start'], 3), 'end': round(cue['end'], 3)})
    all_words.extend({**w, 'start': round(current+w['start'], 3), 'end': round(current+w['end'], 3), 'clip': i+1} for w in aligned)
    current += len(x)/SR + GAPS[i]

# The last semantic teaser card is held beyond speech to the last encoded frame.
DURATION = math.ceil((current + 3.05) * 30) / 30
N = round(DURATION * SR)
narration = np.zeros(N, dtype=np.float64)
for clip, x in clips:
    at = round(clip['start'] * SR)
    narration[at:at+len(x)] += x

# An original, intentionally quiet, paper-world musical bed. All oscillators and
# sound effects below are procedural: no downloaded music, footage or samples.
score = np.zeros(N, dtype=np.float64)
notes = [329.63, 392.00, 493.88, 392.00, 349.23, 440.00, 523.25, 440.00,
         329.63, 392.00, 493.88, 587.33, 349.23, 440.00, 523.25, 440.00]
for k, start in enumerate(np.arange(.0, DURATION, .8)):
    L = min(int(1.38 * SR), N - int(start * SR))
    tt = np.arange(L)/SR
    f = notes[k % len(notes)]
    env = (1 - np.exp(-tt * 35)) * np.exp(-tt * 2.7)
    pluck = (np.sin(2*np.pi*f*tt) + .24*np.sin(2*np.pi*f*2.01*tt) + .09*np.sin(2*np.pi*f*3*tt)) * env * .018
    score[int(start*SR):int(start*SR)+L] += pluck
# Airy sustained tones, low under the narration.
t = np.arange(N)/SR
score += .0035*np.sin(2*np.pi*110*t) * (0.65 + .35*np.sin(2*np.pi*.075*t))
# Gentle duck during speech, smoothed enough not to pump syllable by syllable.
mask = np.zeros(N, dtype=np.float64)
for clip, _ in clips:
    a, b = max(0, int((clip['start']-.06)*SR)), min(N, int((clip['end']+.12)*SR))
    mask[a:b] = 1
width = 4800
padded = np.pad(mask, (width//2, width//2 - 1))
cumulative = np.r_[0., np.cumsum(padded)]
mask = (cumulative[width:] - cumulative[:-width]) / width
score *= (1 - .25*mask)
score *= np.minimum(1, t/.5) * np.minimum(1, (DURATION-t)/1.6)

fx = np.zeros(N, dtype=np.float64)
rng = np.random.default_rng(20261113)
def add(at, signal):
    at = int(at*SR); end = min(N, at+len(signal))
    if at < end: fx[at:end] += signal[:end-at]
def thump(at, amp=.12, f=100, length=.3):
    tt=np.arange(int(length*SR))/SR
    add(at, amp*np.sin(2*np.pi*(f*tt - 30*tt*tt))*np.exp(-tt*22))
def rustle(at, length=.24, amp=.035):
    n=int(length*SR); tt=np.arange(n)/SR; raw=rng.normal(0,1,n)
    bright=raw-np.convolve(raw,np.ones(9)/9,mode='same')
    add(at, amp*bright*np.sin(np.pi*tt/length)**2)
def tone(at, f, amp=.035, length=.48):
    tt=np.arange(int(length*SR))/SR
    add(at, amp*(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*6))

thump(.65, .22, 125, .35)             # fallen book against the floor
rustle(.55, .22, .027)                # paper and cover movement
rustle(.89, .30, .014)                # short aspirated gasp impression
brain_at = clips[2][0]['start']
tone(brain_at + .74, 660, .027, .50)  # alarm emphasis, not an electronic siren
heart_at = clips[4][0]['start']
for beat in [heart_at+.25, heart_at+1.05, heart_at+1.85, heart_at+2.65, heart_at+3.45]:
    thump(beat, .075, 75, .20); thump(beat+.16, .052, 92, .16)
rustle(clips[7][0]['start']+.55, .28, .023)   # book settles on paper floor
tone(clips[8][0]['start']+.65, 523.25, .022, .55)
tone(clips[9][0]['start']+.08, 392.00, .018, .7)

mix = narration + score + fx
# Prevent accidental integer clipping before loudness normalisation.
peak = np.max(np.abs(mix))
if peak > .94: mix *= .94/peak
raw_file = OUT/'mix-unmastered.wav'
write_wav(raw_file, mix)
master = OUT/'master.wav'
subprocess.run([FF, '-v','error','-y','-i',str(raw_file), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar','48000','-ac','2','-c:a','pcm_s16le',str(master)], check=True)

result = {'duration': round(DURATION, 6), 'fps': 30, 'sample_rate': SR,
          'voice': 'voice-01, Voice Sample 1 selected for Pilot 02',
          'narration_rate': 'original; quiet padding removed, individual levels matched',
          'alignment': 'PocketSphinx forced alignment against the exact script; human listening and sync review required',
          'clips': [clip for clip, _ in clips], 'words': all_words, 'captions': captions,
          'sound': 'Original procedural plucked bed, book thud/rustle, breath impression, alarm accent, heart beats and soft resolve.'}
(ROOT/'audio'/'timeline.json').write_text(json.dumps(result, indent=2)+'\n', encoding='utf8')
print(json.dumps({'duration': result['duration'], 'clips': result['clips'], 'captions': captions}, indent=2))
