import { realpathSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export function forwardScript(metaUrl, scriptName) {
  const realDir = dirname(realpathSync(fileURLToPath(metaUrl)));
  const repoRoot = resolve(realDir, '../../..');
  const target = resolve(repoRoot, 'scripts', scriptName);
  if (!existsSync(target)) {
    console.error(`[infograph] Missing repository script: ${target}`);
    process.exit(1);
  }
  const res = spawnSync(process.execPath, [target, ...process.argv.slice(2)], {
    stdio: 'inherit'
  });
  process.exit(res.status ?? 1);
}
