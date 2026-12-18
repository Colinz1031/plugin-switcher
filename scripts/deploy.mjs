import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const TARGET = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'plugin-switcher');

await fs.mkdir(path.join(TARGET, 'dist'), { recursive: true });
await fs.mkdir(path.join(TARGET, 'assets'), { recursive: true });

for (const rel of [
  'plugin.json',
  'mcp_config.json',
  'README.md',
  'LICENSE',
  path.join('assets', 'logo.svg'),
  path.join('dist', 'server.mjs'),
  path.join('dist', 'app.html'),
]) {
  await fs.copyFile(path.join(ROOT, rel), path.join(TARGET, rel));
}

console.log(`Deployed plugin-switcher to ${TARGET}`);
