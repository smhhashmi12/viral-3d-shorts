"""Measure the unchanged mix against its original procedural components.

Recreates the original voice, score and effects arrays in memory for correlation
only. It never writes or changes audio. These numbers do not replace listening.
"""
from pathlib import Path
import math
import subprocess
import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000


def samples(file):
    raw = subprocess.check_output([FF, '-v', 'error', '-i', str(file), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def corr(a, b):
    a, b = a - np.mean(a), b - np.mean(b)
    den = np.linalg.norm(a) * np.linalg.norm(b)
    return float(np.dot(a, b) / den) if den else 0.


def db(x):
    return round(20 * math.log10(max(float(np.sqrt(np.mean(x*x))), 1e-12)), 1)


def measure_stems(video, timeline):
    duration = timeline['duration']
    n = round(duration * SR)
    clips = timeline['clips']
    narration = np.zeros(n)
    for clip in clips:
        audio = samples(ROOT/'assets/voice-raw'/clip['source'])
        block = SR // 100
        energy = np.sqrt(np.mean(audio[:len(audio)//block*block].reshape(-1, block)**2, axis=1))
        active = np.flatnonzero(energy > 10**(-45/20))
        if not len(active):
            raise RuntimeError(f"No source voice signal: {clip['source']}")
        first = max(0, int(active[0]*block - .04*SR))
        last = min(len(audio), int((active[-1]+1)*block + .08*SR))
        speech = audio[first:last]
        level = np.sqrt(np.mean(speech**2))
        gain = min((10**(-21/20))/max(level, 1e-8), .82/max(float(np.max(np.abs(speech))), 1e-8))
        at = round(clip['start']*SR)
        narration[at:at+len(speech)] += speech*gain

    # Reproduce the procedural sound design in build-audio.py (not a remix).
    score = np.zeros(n)
    notes = [329.63,392.00,493.88,392.00,349.23,440.00,523.25,440.00,
             329.63,392.00,493.88,587.33,349.23,440.00,523.25,440.00]
    for k, start in enumerate(np.arange(0., duration, .8)):
        length = min(int(1.38*SR), n-int(start*SR))
        tt = np.arange(length)/SR
        freq = notes[k % len(notes)]
        envelope = (1-np.exp(-tt*35))*np.exp(-tt*2.7)
        pluck = (np.sin(2*np.pi*freq*tt)+.24*np.sin(2*np.pi*freq*2.01*tt)+.09*np.sin(2*np.pi*freq*3*tt))*envelope*.018
        score[int(start*SR):int(start*SR)+length] += pluck
    t = np.arange(n)/SR
    score += .0035*np.sin(2*np.pi*110*t)*(.65+.35*np.sin(2*np.pi*.075*t))
    mask = np.zeros(n)
    for clip in clips:
        a, b = max(0,int((clip['start']-.06)*SR)), min(n,int((clip['end']+.12)*SR))
        mask[a:b] = 1
    width=4800
    padded=np.pad(mask,(width//2,width//2-1))
    cumulative=np.r_[0.,np.cumsum(padded)]
    mask=(cumulative[width:]-cumulative[:-width])/width
    score *= (1-.25*mask)
    score *= np.minimum(1,t/.5)*np.minimum(1,(duration-t)/1.6)
    fx=np.zeros(n)
    rng=np.random.default_rng(20261113)
    def add(at,signal):
        at=int(at*SR);end=min(n,at+len(signal))
        if at<end:fx[at:end]+=signal[:end-at]
    def thump(at,amp=.12,f=100,length=.3):
        tt=np.arange(int(length*SR))/SR
        add(at,amp*np.sin(2*np.pi*(f*tt-30*tt*tt))*np.exp(-tt*22))
    def rustle(at,length=.24,amp=.035):
        length_n=int(length*SR);tt=np.arange(length_n)/SR;raw=rng.normal(0,1,length_n)
        bright=raw-np.convolve(raw,np.ones(9)/9,mode='same')
        add(at,amp*bright*np.sin(np.pi*tt/length)**2)
    def tone(at,f,amp=.035,length=.48):
        tt=np.arange(int(length*SR))/SR
        add(at,amp*(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*6))
    thump(.65,.22,125,.35);rustle(.55,.22,.027);rustle(.89,.30,.014)
    tone(clips[2]['start']+.74,660,.027,.50)
    heart_at=clips[4]['start']
    for beat in [heart_at+.25,heart_at+1.05,heart_at+1.85,heart_at+2.65,heart_at+3.45]:
        thump(beat,.075,75,.20);thump(beat+.16,.052,92,.16)
    rustle(clips[7]['start']+.55,.28,.023)
    tone(clips[8]['start']+.65,523.25,.022,.55)
    tone(clips[9]['start']+.08,392,.018,.7)

    encoded=samples(video)[:n]
    if len(encoded)<n:raise RuntimeError('Encoded audio is shorter than the original mix')
    matrix=np.stack([narration,score,fx],axis=1)
    coef=np.linalg.lstsq(matrix[::4],encoded[::4],rcond=None)[0]
    predicted=matrix@coef
    def interval(start,end):return slice(round(start*SR),round(end*SR))
    music_window=interval(33.3,35.2)
    book_window=interval(.55,.78)
    heart_window=interval(12.2,12.7)
    def fx_correlation(w):
        residual=encoded[w]-coef[0]*narration[w]-coef[1]*score[w]
        return corr(residual,fx[w])
    # Verify that this reconstruction is the original unmastered mix before
    # relying on component estimates. The source WAV is generated/ignored.
    unmastered=ROOT/'audio/generated/mix-unmastered.wav'
    original_mix_correlation=round(corr(narration+score+fx,samples(unmastered)[:n]),4) if unmastered.exists() else None
    return {
        'reconstruction_vs_original_unmastered':original_mix_correlation,
        'reconstruction_vs_encoded_mix':round(corr(predicted,encoded),4),
        'estimated_full_timeline_rms_dbfs':{'voice':db(narration*coef[0]),'music':db(score*coef[1]),'sfx':db(fx*coef[2])},
        'music_only_window_seconds':[33.3,35.2],
        'music_only_window_rms_dbfs':db(encoded[music_window]),
        'music_only_source_correlation':round(corr(encoded[music_window],score[music_window]),4),
        'book_sfx_residual_correlation':round(fx_correlation(book_window),4),
        'heartbeat_sfx_residual_correlation':round(fx_correlation(heart_window),4),
        'scope':'Component estimates and correlations from decoded audio; the bed is deliberately quiet. Perceived intelligibility and balance require human listening.'
    }
