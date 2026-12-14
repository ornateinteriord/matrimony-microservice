const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const serviceDir = path.resolve(__dirname, '..');
const args = process.argv.slice(2);

const candidateBins = [
  path.resolve(serviceDir, 'node_modules/wrangler/bin/wrangler.js'),
  path.resolve(serviceDir, '../../node_modules/wrangler/bin/wrangler.js'),
];
const wranglerBin = candidateBins.find((p) => fs.existsSync(p));

const env = {
  ...process.env,
  WRANGLER_BUILD_PLATFORM: process.env.WRANGLER_BUILD_PLATFORM || 'node',
  WRANGLER_BUILD_CONDITIONS: process.env.WRANGLER_BUILD_CONDITIONS || 'workerd,worker,node',
};

const child = wranglerBin
  ? spawn(process.execPath, [wranglerBin, ...args], {
      cwd: serviceDir,
      stdio: 'inherit',
      env,
    })
  : spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wrangler', ...args], {
      cwd: serviceDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env,
    });

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
