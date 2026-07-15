import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(scriptDirectory, '..');
const mobileRoot = join(workspaceRoot, 'apps', 'mobile');
const require = createRequire(import.meta.url);
const expoCli = require.resolve('expo/bin/cli');
const nodePath = [join(mobileRoot, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(delimiter);

const child = spawn(process.execPath, [expoCli, 'start', '--web', ...process.argv.slice(2)], {
  cwd: mobileRoot,
  env: { ...process.env, NODE_PATH: nodePath },
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
