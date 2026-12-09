#!/usr/bin/env node
// Installs/syncs all three Infograph skills globally across local agent harnesses
// and installs the global `infograph-cli` command into ~/.local/bin so any agent
// in any workspace can invoke route-scene, check-scene, check-report, theme-pack, etc.
import { lstatSync, mkdirSync, readlinkSync, symlinkSync, unlinkSync, writeFileSync, chmodSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const home = homedir();
const skills = ['infograph-master', 'narrative-design', 'visual-metaphor-intelligence'];

const targetSkillDirs = [
  join(home, '.agents', 'skills'),
  join(home, '.claude', 'skills'),
  join(home, '.codex', 'skills'),
  join(home, '.gemini', 'config', 'skills')
];

function ensureSymlink(linkPath, targetPath) {
  mkdirSync(dirname(linkPath), { recursive: true });
  try {
    const st = lstatSync(linkPath);
    if (st.isSymbolicLink()) {
      const cur = readlinkSync(linkPath);
      if (cur === targetPath) return 'ok';
      unlinkSync(linkPath);
    } else {
      throw new Error(`Refusing to overwrite non-symlink directory/file at ${linkPath}`);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  symlinkSync(targetPath, linkPath, 'dir');
  return 'linked';
}

const results = [];
for (const dir of targetSkillDirs) {
  for (const skill of skills) {
    const src = join(repoRoot, 'skills', skill);
    const dest = join(dir, skill);
    const status = ensureSymlink(dest, src);
    results.push({ target: dest, source: src, status });
  }
}

// Install global executable CLI into ~/.local/bin/infograph-cli
const binDir = join(home, '.local', 'bin');
mkdirSync(binDir, { recursive: true });
const cliPath = join(binDir, 'infograph-cli');
const cliScript = `#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const REPO = ${JSON.stringify(repoRoot)};
const cmd = process.argv[2];
if (!cmd || cmd === '--help' || cmd === '-h') {
  console.log('Usage: infograph-cli <tool|root> [args...]');
  console.log('Tools: route-scene, check-scene, check-report, theme-pack, check-flowchart, check-metaphor, recommend-charts, render-chart, assemble-report, generate-metaphor-plate, calibrate-metaphor-plates');
  process.exit(0);
}
if (cmd === 'root') {
  console.log(REPO);
  process.exit(0);
}
const scriptName = cmd.endsWith('.mjs') ? cmd : cmd + '.mjs';
const target = join(REPO, 'scripts', scriptName);
if (!existsSync(target)) {
  console.error('Unknown infograph-cli tool: ' + cmd + ' (expected ' + target + ')');
  process.exit(1);
}
const res = spawnSync(process.execPath, [target, ...process.argv.slice(3)], { stdio: 'inherit' });
process.exit(res.status ?? 1);
`;
writeFileSync(cliPath, cliScript, 'utf8');
chmodSync(cliPath, 0o755);

console.log(JSON.stringify({
  repoRoot,
  cli: { path: cliPath, exists: existsSync(cliPath) },
  skillLinks: results
}, null, 2));
