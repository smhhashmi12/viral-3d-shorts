#!/usr/bin/env python3
"""Measure integrated LUFS and true peak using the pinned imageio-ffmpeg binary."""
import json, re, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
if len(sys.argv)<2: raise SystemExit('Usage: python tools/loudness.py <audio-or-video> [report.json]')
source=sys.argv[1]; report=Path(sys.argv[2]) if len(sys.argv)>2 else Path('qa/loudness.json')
ff=imageio_ffmpeg.get_ffmpeg_exe()
cmd=[ff,'-hide_banner','-nostats','-i',source,'-af','loudnorm=I=-14:TP=-1:LRA=7:print_format=json','-f','null','-']
r=subprocess.run(cmd,text=True,capture_output=True)
if r.returncode: raise SystemExit(r.stderr[-3000:])
matches=re.findall(r'\{\s*"input_i".*?\}',r.stderr,re.S)
if not matches: raise SystemExit('Could not parse loudnorm measurements')
data=json.loads(matches[-1])
result={'source':source,'measured_I_LUFS':float(data['input_i']),'measured_true_peak_dBTP':float(data['input_tp']),'measured_LRA_LU':float(data['input_lra']),'target_I_LUFS':-14.0,'target_true_peak_dBTP':-1.0,'target_LRA_LU':7.0,'within_loudness_target':abs(float(data['input_i'])+14)<=1.0,'true_peak_pass':float(data['input_tp'])<=-1.0}
report.parent.mkdir(parents=True,exist_ok=True);report.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
