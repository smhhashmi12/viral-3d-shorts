import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import chromium, { inflate, setupLambdaEnvironment } from '@sparticuz/chromium';

// Remotion's default browser host is not reachable in some sandboxes. This
// wrapper uses the npm-packaged Chromium only for offline CLI operations.
// The bundled AL2023 libraries also cover minimal Debian-based render images.
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
setupLambdaEnvironment(join(tmpdir(), 'al2023', 'lib'));
const executablePath = await chromium.executablePath();
const chromiumOptions = JSON.stringify({
  args: [
    '--no-sandbox',
    '--ignore-gpu-blocklist',
    '--in-process-gpu',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
});

const child = spawn(
  process.execPath,
  [
    'node_modules/@remotion/cli/remotion-cli.js',
    ...process.argv.slice(2),
    `--browser-executable=${executablePath}`,
    `--chromium-options=${chromiumOptions}`,
  ],
  { stdio: 'inherit', env: process.env },
);

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
