# Render Pilot 4 locally on Windows 11

This pack renders Pilot 4 on your own PC using **your installed Google Chrome** and Chrome's ANGLE/WebGL path. It does not use the repository's packaged Chromium/SwiftShader render wrapper. Both modes use Remotion concurrency 1; the test makes 300 frames at half scale (540×960), and the full job makes all 1,174 frames at 1080×1920.

> **Your laptop is a low-memory render machine.** An i5-6200U (2 cores / 4 threads), 8 GB RAM with about 1.6 GB currently free, and Intel HD 520 may render very slowly. Full quality may take hours, can run out of memory, and is not guaranteed on this hardware. Use the test first. Do not start an overnight full render until the test has finished successfully and you have checked its video and duration.

## 1. Install the prerequisites

Install these from their official sites; use the Windows 64-bit installers:

1. **Node.js 22 LTS**: download the Windows Installer (`.msi`) for the **22.x LTS** line from [nodejs.org/en/download](https://nodejs.org/en/download). Keep the installer defaults, including adding Node.js to PATH. Open a new PowerShell window afterward and verify `node --version` starts with `v22.` and `npm --version` prints a version. Node 22.22.3 is suitable if that is the 22.x installer offered to you.
2. **Git for Windows**: install from [git-scm.com/download/win](https://git-scm.com/download/win). The default options are fine. In PowerShell, verify `git --version` works.
3. **Google Chrome**: install the current stable desktop version from [google.com/chrome](https://www.google.com/chrome/). Open Chrome once, then open `chrome://settings/system`, turn on **Use graphics acceleration when available**, and relaunch Chrome. Visit `chrome://gpu` and check that WebGL is available/hardware accelerated. This is a best-effort hardware path; the Intel HD 520 driver or Windows may still limit acceleration. Do not enable force-GPU or SwiftShader flags.

## 2. Get this repository and install its dependencies

Open PowerShell in the folder where you want the project, then run:

```powershell
git clone --branch arena/22e2bff8-viral-3d-shorts --single-branch https://github.com/smhhashmi12/viral-3d-shorts.git
cd viral-3d-shorts\base
npm install
```

Wait for `npm install` to finish without errors. It downloads the project's pinned Remotion and app dependencies. You do not need Python, Blender, a separate system FFmpeg install, or Chrome for Testing for this Windows route. Return to the repository root:

```powershell
cd ..
```

If you already have the repository checked out on this branch, open PowerShell in that repository's root instead; make sure the root contains `RENDER-WINDOWS.md`, `render-windows.bat`, `render-windows.ps1`, and `base\package.json`.

## 3. Prepare the laptop before rendering

- Save your work and close memory-heavy applications, browser windows, games, launchers, and video editors. **Close every Chrome window**. The script checks for running Chrome and stops rather than closing any of your apps.
- Plug in the charger. In **Settings → System → Power & battery**, choose **Best performance** for Power mode while plugged in (some Windows editions show this under **Control Panel → Power Options**).
- Temporarily set **Settings → System → Power & battery → Screen and sleep** so the PC does not go to sleep while plugged in. The display may turn off; that is okay. Keep the lid open and the charger connected. Restore your preferred sleep settings afterward.
- Reopen PowerShell after installing Node/Git. Have at least 2 GB of free RAM before starting; 3 GB or more is preferable on this 8 GB machine. The script refuses to start below 2 GB and warns below 3 GB. It will not kill processes or delete files.
- Leave plenty of free disk space. The output is a new timestamped MP4 on your Windows Desktop, so an existing file is never replaced. The timing test needs at least 1 GB free RAM (1.5 GB recommended); Full requires at least 2 GB and is strongly better with 3 GB or more. With the currently reported ~1.6 GB free, the test can run, but first free more RAM before attempting Full.

## 4. Run the 10-second timing test first

From the repository root, run:

```powershell
.\render-windows.bat Test
```

It renders frames 0–299 of `Pilot04Sleep` at 30 fps and half scale, producing exactly 10 seconds at **540×960**. The output is named like `Pilot-04-sleep-test-540x960-YYYYMMDD-HHMMSS.mp4` on your Desktop. Play it through and check that visuals and audio are present. The script prints elapsed time and seconds per frame.

A rough full-render estimate is `test seconds-per-frame × 1,174`, but this is only a planning guide: complex scenes, heat, memory pressure, and video encoding can change the rate substantially. If the test is unstable, very slow, or fails, do not immediately leave the full job running overnight. Use the troubleshooting section first.

## 5. Render the full Pilot 4 video

Only after the test completes successfully and you have reviewed it, run from the repository root:

```powershell
.\render-windows.bat Full
```

Or double-click `render-windows.bat` to run its default **Full** mode. It renders composition `Pilot04Sleep` (1,174 frames, 30 fps) at **1080×1920**, H.264 video with AAC audio, concurrency 1. The Desktop filename is timestamped, for example `Pilot-04-sleep-1080x1920-YYYYMMDD-HHMMSS.mp4`. Remotion reports progress as it works; at the end the script reports total time, seconds per frame, and the exact MP4 path. Keep the laptop plugged in, awake, and ventilated until it finishes.

The two modes invoke the Remotion CLI directly with the installed Chrome executable and `--gl=angle`, overriding the base project's sandbox-only `swangle` config for this command. No software-rendering fallback or automatic retry is attempted. The full video is not rendered or uploaded by these scripts until you run them on the PC.

## Troubleshooting

- **Node.js version/dependency error**: in a new PowerShell window check `node --version`. Install Node 22.x LTS, then rerun `npm install` inside `base` if `base\node_modules\@remotion\cli\remotion-cli.js` is missing.
- **Chrome still running**: close all Chrome windows and background Chrome apps, then wait a few seconds and rerun. The script intentionally does not terminate Chrome for you.
- **Not enough free RAM**: save work, restart Windows, do not reopen Chrome, close other applications, and retry when at least 3 GB is free if possible. The test stops below 1 GB and warns below 1.5 GB; Full stops below 2 GB and warns below 3 GB. The script never closes apps for you. If the 10-second test still crashes, stop there rather than starting the full render.
- **WebGL / ANGLE / Chrome GPU error**: confirm Chrome graphics acceleration is enabled at `chrome://settings/system`, relaunch Chrome, and inspect `chrome://gpu`. Update the Intel HD Graphics 520 driver using a supported Toshiba/Intel/Windows Update driver. Do not add `--disable-gpu`, `--use-gl=swiftshader`, or force-GPU flags. If the driver cannot provide WebGL, this pack deliberately fails rather than silently using SwiftShader.
- **Target closed / browser crash / rendering stalls**: note the exact error and last reported frame, close other apps, cool the laptop, and try the 10-second test again after rebooting. There is no automatic retry. Do not assume a full render will succeed just because Chrome can play a video.
- **Long render / laptop gets hot**: slow rendering is expected on a 2-core CPU and integrated GPU. Put the laptop on a hard, ventilated surface, keep vents clear, and pause if it becomes unusually hot or unstable. The test's seconds-per-frame provides a rough estimate; it is not a promise.
- **No output / output location**: the script prints the Desktop path before starting and after success. Search the Desktop for the timestamped `Pilot-04-sleep-*.mp4`. On failure, any partial file is left untouched for inspection; the script never removes user files.
- **PowerShell wrapper issue**: invoke the `.bat` from the repository root. The wrapper uses Windows PowerShell with process-scoped `ExecutionPolicy Bypass`; it does not change your machine's execution-policy settings.
