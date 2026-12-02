#!/usr/bin/env python3
"""Technical QA of the actual B2 MP4. Signal checks cannot replace listening."""
from pathlib import Path
import hashlib
import json
import math
import re
import subprocess

import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT/'output/film.mp4'
MIX = ROOT/'audio/generated/master.wav'
QA = ROOT/'qa'
QA.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
PROBE = subprocess.check_output(['node','-p',"require('ffprobe-static').path"], cwd=ROOT, text=True).strip()

def command(args):
    r=subprocess.run([FF,'-hide_banner',*args],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    if r.returncode: raise RuntimeError(f'FFmpeg failed ({r.returncode}): {r.stderr[-3000:]}')
    return r.stdout+'\n'+r.stderr

def samples(file):
    result=subprocess.run([FF,'-v','error','-i',str(file),'-vn','-ac','1','-ar','8000','-f','f32le','-'],stdout=subprocess.PIPE,check=True)
    return np.frombuffer(result.stdout,dtype='<f4').astype(np.float64)

def rms(x):
    return round(20*math.log10(max(float(np.sqrt(np.mean(x*x))),1e-10)),1) if len(x) else None

def correlation(a,b):
    n=min(len(a),len(b))-320
    best=(-1,0)
    if n<=0:return best
    for shift in range(-160,161,4):
        x=a[160:n:16];y=b[160+shift:n+shift:16]
        den=np.linalg.norm(x)*np.linalg.norm(y)
        score=float(np.dot(x,y)/den) if den else 0
        if score>best[0]:best=(score,shift)
    return best

def words(text):return re.findall(r"[a-z]+(?:'[a-z]+)?",text.lower())

def source_correlations(rendered, clips):
    # Verify the encoded audio contains each real speech source, not merely
    # audible music in those intervals. Source gain is irrelevant to correlation.
    results = {}
    for clip in clips:
        voice = samples(ROOT/'assets/voice-raw'/clip['source'])
        trim = round(clip['source_trim_start'] * 8000)
        start, end = round(clip['start'] * 8000), round(clip['end'] * 8000)
        n = min(end-start, len(voice)-trim)
        if n <= 0:
            raise RuntimeError(f"Missing speech samples for clip {clip['id']}")
        a = voice[trim:trim+n]; a = a-np.mean(a)
        best = (-1., 0)
        for shift in range(-24, 25):  # account for timeline rounding to 1 ms
            if start+shift < 0 or start+shift+n > len(rendered):
                continue
            b = rendered[start+shift:start+shift+n]; b = b-np.mean(b)
            den = np.linalg.norm(a)*np.linalg.norm(b)
            value = float(np.dot(a,b)/den) if den else 0.
            if value > best[0]: best = value, shift
        results[str(clip['id'])] = {'source':clip['source'], 'correlation':round(best[0],4), 'offset_samples_at_8khz':best[1]}
    return results

if not VIDEO.exists(): raise SystemExit('Final render is not present')
info=json.loads(subprocess.check_output([PROBE,'-v','error','-show_streams','-show_format','-of','json',str(VIDEO)]))
v=next(s for s in info['streams'] if s['codec_type']=='video')
a=next(s for s in info['streams'] if s['codec_type']=='audio')
timeline=json.loads((ROOT/'audio/timeline.json').read_text())
project=json.loads((ROOT/'project.json').read_text())
expected_frames=round(timeline['duration']*30)
frames=int(v.get('nb_frames',0)); duration=float(v.get('duration',info['format']['duration']))
num,den=map(int,v['r_frame_rate'].split('/'));fps=num/den
# Complete decode and error checking (not just probing container headers).
command(['-v','error','-xerror','-i',str(VIDEO),'-f','null','-'])
analysis=command(['-i',str(VIDEO),'-vf','blackdetect=d=0.03:pix_th=0.02,freezedetect=n=-55dB:d=1.2','-af','ebur128=peak=true,silencedetect=noise=-45dB:d=1','-f','null','-'])
(QA/'signal-analysis.log').write_text(analysis)
loud=re.findall(r'I:\s*(-?\d+(?:\.\d+)?) LUFS',analysis)
peaks=re.findall(r'Peak:\s*(-?\d+(?:\.\d+)?) dBFS',analysis)
lufs=float(loud[-1]) if loud else None
peak=float(peaks[-1]) if peaks else None
black=re.findall(r'black_start:[^\n]+',analysis)
freeze=[float(x) for x in re.findall(r'freeze_start:\s*([\d.]+)',analysis)]
silence=[float(x) for x in re.findall(r'silence_start:\s*([\d.]+)',analysis)]
rendered,source=samples(VIDEO),samples(MIX)
score,offset=correlation(rendered,source)
levels={str(clip['id']):rms(rendered[round(clip['start']*8000):round(clip['end']*8000)]) for clip in timeline['clips']}
speech_correlations=source_correlations(rendered, timeline['clips'])
caption_words=words(' '.join(c['text'] for c in project['captions']))
spoken_words=[w['word'] for w in timeline['words']]
last_text=next(l['text'] for l in project['shots'][-1]['layers'] if l['id']=='s10-teaser')
expected_teaser="Next: What happens inside you when you don't sleep?"
checks={
 'full_decode':True,
 'native_1080_by_1920':(v['width'],v['height'])==(1080,1920),
 '30_fps':abs(fps-30)<1e-6,
 'frame_count_matches_timeline':frames==expected_frames,
 'duration_30_to_45_seconds':30<=duration<=45,
 'h264_and_aac':v['codec_name']=='h264' and a['codec_name']=='aac',
 'stereo_48khz':a['channels']==2 and int(a['sample_rate'])==48000,
 'integrated_loudness_near_minus_16_lufs':lufs is not None and -18<=lufs<=-14,
 'true_peak_below_zero':peak is not None and peak<0,
 'no_detected_black_frames':not black,
 'no_silence_longer_than_one_second':not silence,
 'encoded_mix_correlates_with_master':score>.9,
 'all_ten_narration_windows_have_signal':all(x is not None and x>-35 for x in levels.values()),
 'all_ten_narration_sources_present_in_encoded_audio':all(x['correlation']>.9 for x in speech_correlations.values()),
 'captions_cover_script_in_order':caption_words==spoken_words,
 'exact_teaser_is_on_final_shot':last_text==expected_teaser and project['shots'][-1]['end']>=duration-.01,
}
# Inspectable stills are taken from the encoded MP4, not the source painter.
command(['-v','error','-y','-i',str(VIDEO),'-vf',f'select=eq(n\\,{frames-1})','-frames:v','1',str(QA/'last-frame.jpg')])
indices=sorted(set([0,21,48,158,234,321,390,486,600,690,780,900,frames-1]))
selection='+'.join(f'eq(n\\,{i})' for i in indices)
command(['-v','error','-y','-i',str(VIDEO),'-vf',f'select={selection},scale=270:480,tile=4x4','-frames:v','1',str(QA/'encoded-contact-sheet.jpg')])
report={'file':VIDEO.name,'bytes':VIDEO.stat().st_size,'sha256':hashlib.sha256(VIDEO.read_bytes()).hexdigest(),'md5':hashlib.md5(VIDEO.read_bytes()).hexdigest(),
 'duration_seconds':duration,'video':{'codec':v['codec_name'],'width':v['width'],'height':v['height'],'fps':fps,'frames':frames},
 'audio':{'codec':a['codec_name'],'sample_rate':int(a['sample_rate']),'channels':a['channels'],'integrated_lufs':lufs,'true_peak_dbfs':peak,'mix_correlation':round(score,4),'mix_offset_samples_at_8khz':offset,'narration_window_rms_dbfs':levels,'narration_source_correlations':speech_correlations},
 'black_events':black,'detected_freeze_starts_for_manual_review':freeze,'long_silence_starts':silence,'checks':checks,
 'scope':'Automated measurements and sampled encoded frames only; no human listening, independent reference comparison, caption-sync judgment or in-platform phone review is implied.'}
(QA/'report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
failed=[k for k,value in checks.items() if not value]
if failed: raise SystemExit('Technical QA failed: '+', '.join(failed))
print('Technical QA passed. Human listening and creative/platform review remain required.')
