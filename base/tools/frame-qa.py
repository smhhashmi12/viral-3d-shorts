#!/usr/bin/env python3
"""Fast whole-film visual scan: black/white frames, frozen runs and frame-to-frame jumps."""
import argparse, json, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
import numpy as np

p=argparse.ArgumentParser();p.add_argument('video');p.add_argument('--fps',type=float,default=30);p.add_argument('--out',default='qa/frame-qa.json');a=p.parse_args()
ff=imageio_ffmpeg.get_ffmpeg_exe(); cmd=[ff,'-v','error','-i',a.video,'-vf','scale=128:228:flags=area','-f','rawvideo','-pix_fmt','rgb24','-']
proc=subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
raw,err=proc.communicate()
if proc.returncode: raise SystemExit(err.decode(errors='replace'))
stride=128*228*3
if len(raw)%stride: raise SystemExit(f'Decoder returned {len(raw)} bytes, not aligned to RGB frames')
frames=np.frombuffer(raw,dtype=np.uint8).reshape((-1,228,128,3))
if len(frames)<2: raise SystemExit('Need at least two decoded frames')
luma=frames.astype(np.float32).mean(axis=3)/255
means=luma.mean(axis=(1,2)); mins=np.quantile(luma,0.01,axis=(1,2)); maxs=np.quantile(luma,0.99,axis=(1,2))
delta=np.abs(frames[1:].astype(np.int16)-frames[:-1].astype(np.int16)).mean(axis=(1,2,3))/255
black=np.where((means<0.012)&(maxs<0.04))[0].tolist(); white=np.where((means>0.988)&(mins>0.96))[0].tolist()
jumps=np.where((delta>0.34)|(np.quantile(np.abs(frames[1:].astype(np.int16)-frames[:-1].astype(np.int16)),0.99,axis=(1,2,3))/255>0.86))[0].tolist()
# An exact/near-exact hold longer than 1.2 s is reported for review, not automatically failed.
threshold=0.0018; frozen=[]; start=None
for i,d in enumerate(delta):
    if d<=threshold:
        if start is None:start=i
    elif start is not None:
        if i-start>=36:frozen.append({'start_frame':start,'end_frame':i,'duration_s':round((i-start)/a.fps,3)})
        start=None
if start is not None and len(delta)-start>=36:frozen.append({'start_frame':start,'end_frame':len(frames)-1,'duration_s':round((len(frames)-1-start)/a.fps,3)})
result={'video':str(Path(a.video)),'decoded_frames':len(frames),'fps_assumed':a.fps,'duration_s':round(len(frames)/a.fps,3),'black_frames':black,'white_frames':white,'frozen_runs_over_1_2s':frozen,'largest_mean_frame_delta':round(float(delta.max()),4),'large_jumps_frame_indices':jumps,'status':'review-required' if black or white or frozen or jumps else 'pass'}
out=Path(a.out);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
if black or white:sys.exit(2)
