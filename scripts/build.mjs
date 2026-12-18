import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

await fs.mkdir(DIST, { recursive: true });

// 1. Bundle standalone Node MCP server
await esbuild.build({
  entryPoints: [path.join(ROOT, 'src', 'server.mjs')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: path.join(DIST, 'server.mjs'),
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  minify: false,
  sourcemap: false,
});

// 2. Bundle browser UI JS in memory and inline into single self-contained HTML
const uiBuild = await esbuild.build({
  entryPoints: [path.join(ROOT, 'src', 'ui', 'app.js')],
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  write: false,
  minify: true,
});

const jsCode = uiBuild.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const cssCode = (await fs.readFile(path.join(ROOT, 'src', 'ui', 'styles.css'), 'utf8')).replace(
  /<\/style/gi,
  '<\\/style',
);

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plugin Switcher</title>
<style>${cssCode}</style>
</head>
<body>
<div id="root"></div>
<script>${jsCode}</script>
</body>
</html>
`;

await fs.writeFile(path.join(DIST, 'app.html'), html, 'utf8');

const serverStat = await fs.stat(path.join(DIST, 'server.mjs'));
const htmlStat = await fs.stat(path.join(DIST, 'app.html'));
console.log(`Built dist/server.mjs (${(serverStat.size / 1024).toFixed(1)} KB)`);
console.log(`Built dist/app.html (${(htmlStat.size / 1024).toFixed(1)} KB)`);
