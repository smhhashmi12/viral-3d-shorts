#!/usr/bin/env python3
"""Technical QA for the delivered pilot MP4; also creates a 3x3 visual contact sheet."""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT / "out/pilot-01-hold-your-breath.mp4"
QA = ROOT / "out/qa"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def run(args: list[str]) -> str:
    result = subprocess.run([FFMPEG, "-hide_banner", *args], capture_output=True, text=True)
    return result.stdout + result.stderr


def main() -> None:
    if not VIDEO.exists():
        raise SystemExit(f"Render not found: {VIDEO}")
    QA.mkdir(parents=True, exist_ok=True)

    probe = run(["-i", str(VIDEO), "-f", "null", "-"])
    (QA / "probe.txt").write_text(probe)
    duration_match = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", probe)
    video_match = re.search(r"Video: (\w+).*?(\d{3,4})x(\d{3,4}).*?(\d+(?:\.\d+)?) fps", probe)
    audio_match = re.search(r"Audio: (\w+).*?(\d+) Hz.*?, (mono|stereo)", probe)
    if not duration_match or not video_match or not audio_match:
        raise SystemExit("Could not parse stream metadata; see out/qa/probe.txt")

    hours, minutes, seconds = duration_match.groups()
    duration = int(hours) * 3600 + int(minutes) * 60 + float(seconds)
    codec, width, height, fps = video_match.groups()
    audio_codec, sample_rate, channels = audio_match.groups()

    checks = {
        "duration_38_seconds": abs(duration - 38) <= 0.12,
        "resolution_1080x1920": (width, height) == ("1080", "1920"),
        "frame_rate_30fps": abs(float(fps) - 30) <= 0.01,
        "h264_video": codec == "h264",
        "aac_audio": audio_codec == "aac",
        "stereo_48khz": sample_rate == "48000" and channels == "stereo",
    }

    signal = run([
        "-i", str(VIDEO),
        "-vf", "blackdetect=d=0.20:pix_th=0.02,freezedetect=n=-55dB:d=1.20",
        "-af", "ebur128=peak=true", "-f", "null", "-",
    ])
    (QA / "signal.txt").write_text(signal)
    black_events = re.findall(r"black_start:[^\n]+", signal)
    freeze_events = re.findall(r"freeze_start:[^\n]+", signal)
    loudness = re.findall(r"I:\s*(-?\d+(?:\.\d+)?) LUFS", signal)
    true_peak = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?) dBFS", signal)
    if loudness:
        checks["loudness_near_minus_15_lufs"] = abs(float(loudness[-1]) + 15) <= 1.0
    if true_peak:
        checks["true_peak_below_minus_1"] = float(true_peak[-1]) <= -0.9
    checks["no_detected_black_segments"] = len(black_events) == 0
    checks["no_detected_frozen_segments"] = len(freeze_events) == 0

    frames = [0, 114, 240, 360, 540, 696, 885, 1035, 1104]
    select = "+".join(f"eq(n\\,{frame})" for frame in frames)
    run([
        "-y", "-i", str(VIDEO), "-vf",
        f"select='{select}',scale=270:480,tile=3x3",
        "-frames:v", "1", str(QA / "contact-sheet.jpg"),
    ])

    report = {
        "file": VIDEO.name,
        "bytes": VIDEO.stat().st_size,
        "duration_seconds": duration,
        "video": {"codec": codec, "width": int(width), "height": int(height), "fps": float(fps)},
        "audio": {
            "codec": audio_codec,
            "sample_rate": int(sample_rate),
            "channels": channels,
            "integrated_lufs": float(loudness[-1]) if loudness else None,
            "true_peak_dbfs": float(true_peak[-1]) if true_peak else None,
        },
        "black_events": black_events,
        "freeze_events": freeze_events,
        "checks": checks,
        "contact_sheet": "out/qa/contact-sheet.jpg",
    }
    (QA / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    failed = [name for name, passed in checks.items() if not passed]
    if failed:
        raise SystemExit("QA checks failed: " + ", ".join(failed))
    print("All technical QA checks passed.")


if __name__ == "__main__":
    main()
