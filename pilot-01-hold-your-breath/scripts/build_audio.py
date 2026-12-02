#!/usr/bin/env python3
"""Build the pilot's narration, original procedural score/SFX, and final stereo mix.

Only the Python standard library plus imageio-ffmpeg is required. Every random
choice is seeded. Stereo pan follows screen position; effect pitch follows the
visual size/weight of the event (large diaphragm = low, small molecules = high).
"""

from __future__ import annotations

import json
import math
import random
import re
import struct
import subprocess
import wave
from array import array
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TIMELINE = json.loads((ROOT / "src/lib/timeline.json").read_text())
OUT = ROOT / "out/audio"
PUBLIC = ROOT / "public/audio"
RAW = ROOT / "assets/voice-raw"
RATE = 48_000
DURATION = float(TIMELINE["durationSeconds"])
SAMPLES = int(DURATION * RATE)

try:
    import imageio_ffmpeg
except ImportError as error:
    raise SystemExit(
        "Missing imageio-ffmpeg. Run: python3 -m pip install -r scripts/requirements.txt"
    ) from error

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def run(command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, text=True, capture_output=True, check=True)


def duration_of(path: Path) -> float:
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path), "-f", "null", "-"],
        text=True,
        capture_output=True,
    )
    match = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", result.stderr)
    if not match:
        raise RuntimeError(f"Could not read duration for {path}:\n{result.stderr}")
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def atempo_chain(ratio: float) -> str:
    filters: list[str] = []
    while ratio > 2.0:
        filters.append("atempo=2.0")
        ratio /= 2.0
    while ratio < 0.5:
        filters.append("atempo=0.5")
        ratio /= 0.5
    filters.append(f"atempo={ratio:.8f}")
    return ",".join(filters)


def read_mono(path: Path) -> array:
    with wave.open(str(path), "rb") as source:
        assert source.getnchannels() == 1, path
        assert source.getsampwidth() == 2, path
        assert source.getframerate() == RATE, path
        samples = array("h")
        samples.frombytes(source.readframes(source.getnframes()))
    if struct.pack("=h", 1) != struct.pack("h", 1):
        samples.byteswap()
    return samples


def write_stereo(path: Path, samples: array) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as target:
        target.setnchannels(2)
        target.setsampwidth(2)
        target.setframerate(RATE)
        target.writeframes(samples.tobytes())


def clamp16(value: float) -> int:
    return max(-32767, min(32767, int(value)))


def prepare_narration() -> array:
    voice = array("h", [0]) * (SAMPLES * 2)
    report: list[dict[str, float | str]] = []

    for segment in TIMELINE["voice"]:
        source = RAW / segment["file"]
        trimmed = OUT / "voice" / f"{segment['id']}-trimmed.wav"
        fitted = OUT / "voice" / f"{segment['id']}-fitted.wav"
        trimmed.parent.mkdir(parents=True, exist_ok=True)

        trim_filter = (
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
            "areverse,"
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,"
            "areverse"
        )
        run([
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", str(source),
            "-af", trim_filter, "-ar", str(RATE), "-ac", "1", str(trimmed),
        ])
        raw_duration = duration_of(trimmed)
        target_duration = float(segment["duration"])
        ratio = raw_duration / target_duration
        filters = (
            f"{atempo_chain(ratio)},highpass=f=65,lowpass=f=15500,"
            f"loudnorm=I=-17:TP=-2:LRA=7,apad,atrim=duration={target_duration:.5f},"
            f"aresample={RATE},aformat=sample_fmts=s16:channel_layouts=mono"
        )
        run([
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", str(trimmed),
            "-af", filters, "-ar", str(RATE), "-ac", "1", str(fitted),
        ])
        clip = read_mono(fitted)
        offset = int(float(segment["start"]) * RATE)
        for index, sample in enumerate(clip):
            destination = (offset + index) * 2
            if destination + 1 >= len(voice):
                break
            voice[destination] = sample
            voice[destination + 1] = sample
        report.append({
            "id": segment["id"],
            "raw_seconds": round(raw_duration, 3),
            "target_seconds": target_duration,
            "tempo_ratio": round(ratio, 4),
        })

    (OUT / "narration-fit.json").write_text(json.dumps(report, indent=2) + "\n")
    write_stereo(OUT / "voice.wav", voice)
    return voice


def stereo_gains(pan: float) -> tuple[float, float]:
    angle = (max(-1, min(1, pan)) + 1) * math.pi / 4
    return math.cos(angle), math.sin(angle)


def add_tone(
    design: array,
    start: float,
    duration: float,
    frequency: float,
    amplitude: float,
    pan: float = 0,
    end_frequency: float | None = None,
    sustain: bool = False,
) -> None:
    first = int(start * RATE)
    count = min(int(duration * RATE), SAMPLES - first)
    if count <= 0:
        return
    left_gain, right_gain = stereo_gains(pan)
    end_frequency = end_frequency or frequency
    for index in range(count):
        t = index / RATE
        fraction = index / count
        if sustain:
            envelope = min(1, t / 0.7) * min(1, (duration - t) / 0.8)
        else:
            envelope = min(1, t / 0.008) * math.exp(-4.2 * fraction)
        # Integral of a linearly moving frequency gives a smooth pitch sweep.
        phase = 2 * math.pi * (frequency * t + 0.5 * (end_frequency - frequency) * t * t / duration)
        value = math.sin(phase) + 0.16 * math.sin(phase * 2.01)
        sample = value * amplitude * envelope * 32767
        destination = (first + index) * 2
        design[destination] = clamp16(design[destination] + sample * left_gain)
        design[destination + 1] = clamp16(design[destination + 1] + sample * right_gain)


def add_whoosh(
    design: array,
    start: float,
    duration: float,
    amplitude: float,
    pan_start: float,
    pan_end: float,
    cutoff: float,
    seed: int,
) -> None:
    first = int(start * RATE)
    count = min(int(duration * RATE), SAMPLES - first)
    if count <= 0:
        return
    rng = random.Random(seed)
    filtered = 0.0
    for index in range(count):
        fraction = index / count
        # One-pole noise filter; smaller cutoff means a larger/heavier visual move.
        filtered += cutoff * (rng.uniform(-1, 1) - filtered)
        envelope = math.sin(math.pi * fraction) ** 1.7
        pan = pan_start + (pan_end - pan_start) * fraction
        left_gain, right_gain = stereo_gains(pan)
        sample = filtered * amplitude * envelope * 32767
        destination = (first + index) * 2
        design[destination] = clamp16(design[destination] + sample * left_gain)
        design[destination + 1] = clamp16(design[destination + 1] + sample * right_gain)


def add_pad(design: array, start: float, end: float, frequencies: list[float], amplitude: float) -> None:
    first = int(start * RATE)
    count = min(int((end - start) * RATE), SAMPLES - first)
    duration = end - start
    for index in range(max(0, count)):
        t = index / RATE
        envelope = min(1, t / 0.9) * min(1, (duration - t) / 1.0)
        left = 0.0
        right = 0.0
        for note, frequency in enumerate(frequencies):
            phase = 2 * math.pi * frequency * t
            wave = math.sin(phase) + 0.24 * math.sin(phase * 2.002) + 0.08 * math.sin(phase * 3.01)
            pan = -0.55 + note * 1.1 / max(1, len(frequencies) - 1)
            left_gain, right_gain = stereo_gains(pan)
            left += wave * left_gain
            right += wave * right_gain
        destination = (first + index) * 2
        design[destination] = clamp16(design[destination] + left * amplitude * envelope * 32767)
        design[destination + 1] = clamp16(design[destination + 1] + right * amplitude * envelope * 32767)


def build_design() -> array:
    design = array("h", [0]) * (SAMPLES * 2)

    # A restrained four-chord bed. Each section overlaps its own fades; no loop seam.
    add_pad(design, 0, 10.5, [73.42, 110.00, 146.83, 174.61], 0.027)
    add_pad(design, 10.2, 21.1, [73.42, 110.00, 146.83, 164.81], 0.028)
    add_pad(design, 20.8, 28.6, [65.41, 98.00, 130.81, 155.56], 0.03)
    add_pad(design, 28.2, 36.2, [73.42, 110.00, 146.83, 185.00], 0.028)
    add_pad(design, 35.8, 38, [73.42, 110.00, 146.83, 174.61], 0.03)

    # Hook: large type receives a low impact; the reveal sweeps toward the body.
    add_whoosh(design, 0, 0.75, 0.48, -0.65, 0.1, 0.075, 101)
    add_tone(design, 0.08, 0.85, 72, 0.32, 0, 43)
    add_tone(design, 0.55, 0.35, 520, 0.07, -0.1, 330)

    # Gas chemistry: tiny molecules are high-pitched; O2 is left, CO2 is right.
    add_whoosh(design, 3.35, 0.55, 0.22, 0, 0.45, 0.11, 102)
    for index in range(12):
        at = 4.0 + index * 0.47
        oxygen = index % 2 == 0
        visual_size = 0.6 + (index % 4) * 0.12
        frequency = (980 if oxygen else 690) / visual_size
        add_tone(design, at, 0.16, frequency, 0.045, -0.65 if oxygen else 0.65, frequency * 0.82)
    add_tone(design, 8.9, 0.35, 310, 0.075, 0.65, 250)

    # Brainstem message: pulses descend in pitch as the signal moves down the body.
    add_whoosh(design, 10.35, 0.6, 0.25, 0.4, 0, 0.09, 103)
    add_tone(design, 10.65, 0.6, 660, 0.11, 0.45, 520)
    for index in range(5):
        at = 11.35 + index * 0.5
        add_tone(design, at, 0.25, 740 - index * 85, 0.06, 0.15 - index * 0.07, 540 - index * 55)
    add_tone(design, 14.0, 0.6, 126, 0.25, 0, 72)
    add_tone(design, 14.03, 0.25, 880, 0.065, 0, 650)

    # CO2 clarification: amber card and a single warm alarm, not a scary siren.
    add_tone(design, 16.65, 0.65, 185, 0.22, 0.35, 105)
    add_tone(design, 16.72, 0.3, 520, 0.08, 0.35, 440)

    # Diaphragm: the largest motion gets the lowest, centered thumps.
    add_whoosh(design, 21.0, 0.65, 0.26, -0.2, 0.15, 0.085, 104)
    for index, at in enumerate([22.8, 24.05, 25.3, 26.55, 27.7]):
        add_tone(design, at, 0.5, 96 - index * 3, 0.31, 0.04, 45)
        add_tone(design, at, 0.11, 280, 0.045, 0.04, 180)

    # Protection and release: open consonant chord plus an airy outward pan.
    add_tone(design, 28.45, 0.9, 392, 0.10, -0.15, 523.25, sustain=True)
    add_tone(design, 28.5, 0.9, 493.88, 0.07, 0.2, 659.25, sustain=True)
    add_whoosh(design, 33.3, 1.5, 0.4, 0, 0.75, 0.18, 105)
    add_tone(design, 33.45, 0.8, 240, 0.06, 0.25, 480, sustain=True)

    # Next-video bridge: low paired heartbeats and a short directional sweep.
    add_whoosh(design, 35.95, 0.55, 0.32, -0.55, 0, 0.075, 106)
    for at in [36.12, 36.42, 37.02, 37.32]:
        add_tone(design, at, 0.3, 78, 0.28, 0.05, 48)

    write_stereo(OUT / "design.wav", design)
    return design


def mix(voice: array, design: array) -> array:
    mixed = array("h", [0]) * (SAMPLES * 2)
    envelope = 0.0
    for index in range(SAMPLES):
        voice_sample = voice[index * 2]
        target = min(1.0, abs(voice_sample) / 2100)
        # Fast response to speech, gentle release into the gaps.
        coefficient = 0.002 if target > envelope else 0.00008
        envelope += (target - envelope) * coefficient
        duck = 0.94 - envelope * 0.55
        for channel in range(2):
            destination = index * 2 + channel
            value = voice[destination] * 1.02 + design[destination] * duck
            mixed[destination] = clamp16(value)
    write_stereo(OUT / "mix-pre-master.wav", mixed)
    return mixed


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    print("Preparing selected-voice narration…")
    voice = prepare_narration()
    print("Synthesizing original stereo score and motion-linked SFX…")
    design = build_design()
    print("Ducking and mixing…")
    mix(voice, design)
    print("Mastering to -15 LUFS / -1.5 dBTP…")
    run([
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(OUT / "mix-pre-master.wav"),
        "-af", "loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000",
        "-ar", str(RATE), "-ac", "2", str(PUBLIC / "mix.wav"),
    ])
    print(f"Wrote {PUBLIC / 'mix.wav'}")
    print(f"Narration timing report: {OUT / 'narration-fit.json'}")


if __name__ == "__main__":
    main()
