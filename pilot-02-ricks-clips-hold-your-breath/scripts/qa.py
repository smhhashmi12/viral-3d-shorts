#!/usr/bin/env python3
"""Check the encoded Pilot 02 MP4; signal checks are not a substitute for listening."""
from __future__ import annotations

import hashlib
import json
import math
import re
import subprocess
import sys
from array import array
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT / "out/pilot-02-hold-your-breath.mp4"
MIX = ROOT / "public/audio/mix.wav"
QA = ROOT / "out/qa"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
TIMELINE = json.loads((ROOT / "src/lib/timeline.json").read_text())


def run(args: list[str], *, check: bool = True) -> str:
    result = subprocess.run([FFMPEG, "-hide_banner", *args], capture_output=True, text=True)
    output = result.stdout + result.stderr
    if check and result.returncode:
        raise RuntimeError(f"ffmpeg failed ({result.returncode}):\n{output[-4000:]}")
    return output


def mono8k(path: Path) -> array:
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-loglevel", "error", "-i", str(path), "-vn",
         "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
        capture_output=True, check=True,
    )
    samples = array("h")
    samples.frombytes(result.stdout[:len(result.stdout) // 2 * 2])
    if sys.byteorder != "little":
        samples.byteswap()
    return samples


def correlation(a: array, b: array) -> tuple[float, int]:
    # AAC can introduce a tiny offset; search +/-20 ms and sample every 16th
    # sample. This verifies that the encoded MP4 contains the supplied mix.
    best = (-1.0, 0)
    n = min(len(a), len(b)) - 320
    if n <= 0:
        return best
    for offset in range(-160, 161, 4):
        ab = aa = bb = 0.0
        for i in range(160, n, 16):
            x, y = a[i], b[i + offset]
            ab += x * y
            aa += x * x
            bb += y * y
        score = ab / math.sqrt(aa * bb) if aa and bb else 0.0
        if score > best[0]:
            best = (score, offset)
    return best


def segment_level(samples: array, start: float, duration: float) -> float | None:
    part = samples[int(start * 8000):int((start + duration) * 8000)]
    if not part:
        return None
    rms = math.sqrt(sum(x * x for x in part) / len(part)) / 32768
    return round(20 * math.log10(max(rms, 1e-9)), 1)


def main() -> None:
    if not VIDEO.exists():
        raise SystemExit(f"Render not found: {VIDEO}")
    QA.mkdir(parents=True, exist_ok=True)

    # A complete decode (not merely container headers) catches damaged streams.
    probe = run(["-xerror", "-i", str(VIDEO), "-f", "null", "-"])
    (QA / "probe.txt").write_text(probe)
    duration_match = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", probe)
    video_match = re.search(r"Video: (\w+).*?(\d{3,4})x(\d{3,4}).*?(\d+(?:\.\d+)?) fps", probe)
    audio_match = re.search(r"Audio: (\w+).*?(\d+) Hz.*?, (mono|stereo)", probe)
    decoded = re.findall(r"frame=\s*(\d+)", probe)
    if not (duration_match and video_match and audio_match and decoded):
        raise SystemExit("Could not parse decoded stream metadata; see out/qa/probe.txt")

    hours, minutes, seconds = duration_match.groups()
    duration = int(hours) * 3600 + int(minutes) * 60 + float(seconds)
    codec, width, height, fps = video_match.groups()
    audio_codec, sample_rate, channels = audio_match.groups()
    frames = int(decoded[-1])

    signal = run([
        "-i", str(VIDEO),
        "-vf", "blackdetect=d=0.03:pix_th=0.02,freezedetect=n=-55dB:d=1.2",
        "-af", "ebur128=peak=true,silencedetect=noise=-45dB:d=1", "-f", "null", "-",
    ])
    (QA / "signal.txt").write_text(signal)
    black_events = re.findall(r"black_start:[^\n]+", signal)
    freeze_starts = [float(x) for x in re.findall(r"freeze_start:\s*([\d.]+)", signal)]
    # The intentional ~3 second teaser hold is not a defect.
    unexpected_freezes = [x for x in freeze_starts if x < 1100 / 30]
    silence_starts = [float(x) for x in re.findall(r"silence_start:\s*([\d.]+)", signal)]
    loudness = re.findall(r"I:\s*(-?\d+(?:\.\d+)?) LUFS", signal)
    peak = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?) dBFS", signal)
    lufs = float(loudness[-1]) if loudness else None
    true_peak = float(peak[-1]) if peak else None

    rendered_audio, source_audio = mono8k(VIDEO), mono8k(MIX)
    score, delay = correlation(rendered_audio, source_audio)
    segment_levels = {
        seg["id"]: segment_level(rendered_audio, seg["start"], seg["duration"])
        for seg in TIMELINE["voice"]
    }
    checks = {
        "full_decode_succeeded": True,
        "duration_40_seconds": abs(duration - 40) <= 0.12,
        "exactly_1200_frames": frames == 1200,
        "resolution_1080x1920": (width, height) == ("1080", "1920"),
        "frame_rate_30fps": abs(float(fps) - 30) <= 0.01,
        "h264_video": codec == "h264",
        "aac_audio": audio_codec == "aac",
        "stereo_48khz": sample_rate == "48000" and channels == "stereo",
        "loudness_near_minus_15_lufs": lufs is not None and abs(lufs + 15) <= 1.5,
        "true_peak_below_zero_dbfs": true_peak is not None and true_peak < 0,
        "no_detected_black_segments": not black_events,
        "no_unexpected_freezes_before_card": not unexpected_freezes,
        "no_detected_long_silences": not silence_starts,
        "encoded_audio_matches_master_mix": score > 0.90,
        "every_narration_window_has_audio_signal": all(x is not None and x > -40 for x in segment_levels.values()),
    }

    contact_frames = [0, 75, 210, 330, 450, 600, 750, 1000, 1199]
    select = "+".join(f"eq(n\\,{frame})" for frame in contact_frames)
    run(["-y", "-i", str(VIDEO), "-vf", f"select='{select}',scale=270:480,tile=3x3",
         "-frames:v", "1", str(QA / "contact-sheet.jpg")])

    report = {
        "file": VIDEO.name,
        "bytes": VIDEO.stat().st_size,
        "sha256": hashlib.sha256(VIDEO.read_bytes()).hexdigest(),
        "duration_seconds": duration,
        "video": {"codec": codec, "width": int(width), "height": int(height), "fps": float(fps), "frames": frames},
        "audio": {"codec": audio_codec, "sample_rate": int(sample_rate), "channels": channels,
                  "integrated_lufs": lufs, "true_peak_dbfs": true_peak,
                  "mix_correlation": round(score, 4), "alignment_samples_8khz": delay,
                  "narration_window_rms_dbfs": segment_levels},
        "black_events": black_events,
        "unexpected_freeze_starts": unexpected_freezes,
        "long_silence_starts": silence_starts,
        "checks": checks,
        "contact_sheet": "out/qa/contact-sheet.jpg",
        "human_review": "Listening, narration accuracy, caption timing, phone readability, and in-platform safe areas still require human review."
    }
    (QA / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    failed = [name for name, passed in checks.items() if not passed]
    if failed:
        raise SystemExit("QA checks failed: " + ", ".join(failed))
    print("Automated technical QA checks passed; human listening/review remains necessary.")


if __name__ == "__main__":
    main()
