import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import chromium, {inflate, setupLambdaEnvironment} from '@sparticuz/chromium';

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
setupLambdaEnvironment(join(tmpdir(), 'al2023', 'lib'));
const executablePath = await chromium.executablePath();
const options = JSON.stringify({
  gl: 'swangle',
  flags: {'enable-webgl': true, 'ignore-gpu-blocklist': true, 'in-process-gpu': true},
});
const child = spawn(process.execPath, [
  'node_modules/@remotion/cli/remotion-cli.js', ...process.argv.slice(2),
  `--browser-executable=${executablePath}`, `--chromium-options=${options}`,
], {stdio: 'inherit', env: process.env});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
