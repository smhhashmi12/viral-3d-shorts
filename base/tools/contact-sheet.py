#!/usr/bin/env python3
"""Extract and tile every Nth frame; labels identify source frame indices."""
import argparse, math, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

p=argparse.ArgumentParser();p.add_argument('video');p.add_argument('output');p.add_argument('--every',type=int,default=12);p.add_argument('--width',type=int,default=180);args=p.parse_args()
ff=imageio_ffmpeg.get_ffmpeg_exe(); video=Path(args.video); out=Path(args.output);out.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(prefix='contact-') as tmp:
    pattern=str(Path(tmp)/'f-%06d.jpg')
    filt=f"select=not(mod(n\\,{args.every})),scale={args.width}:-2:flags=lanczos"
    subprocess.run([ff,'-v','error','-i',str(video),'-vf',filt,'-vsync','0','-q:v','4',pattern],check=True)
    frames=sorted(Path(tmp).glob('f-*.jpg'))
    if not frames: raise SystemExit('No decoded frames')
    thumb=Image.open(frames[0]).convert('RGB'); tw,th=thumb.size; label=26; cols=6; rows=math.ceil(len(frames)/cols)
    sheet=Image.new('RGB',(cols*tw,rows*(th+label)),(243,231,207)); draw=ImageDraw.Draw(sheet);font=ImageFont.load_default()
    for i,path in enumerate(frames):
        im=Image.open(path).convert('RGB');x=(i%cols)*tw;y=(i//cols)*(th+label)
        sheet.paste(im,(x,y+label));draw.text((x+5,y+6),f'frame {i*args.every}',fill=(44,32,44),font=font)
    sheet.save(out,quality=92)
    print(f'Wrote {out} · {len(frames)} frames · {args.every}-frame spacing · {sheet.width}x{sheet.height}')
