import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SERVER_PATH = path.join(ROOT, 'dist', 'server.mjs');

const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'agy-plugin-switcher-test-'));
const tmpData = path.join(tmpRoot, 'data');
const tmpProject = path.join(tmpRoot, 'dummy-project');
await fs.mkdir(tmpData, { recursive: true });
await fs.mkdir(path.join(tmpProject, '.agents'), { recursive: true });

await fs.writeFile(
  path.join(tmpProject, '.agents', 'plugins.json'),
  JSON.stringify({ inherits: [{ path: './shared.json' }], entries: [{ path: './local-extra' }] }, null, 2),
  'utf8',
);

const child = spawn(process.execPath, [SERVER_PATH, `--data-dir=${tmpData}`], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

const pending = new Map();
let stdoutBuf = '';
child.stdout.setEncoding('utf8').on('data', (chunk) => {
  stdoutBuf += chunk;
  let nl;
  while ((nl = stdoutBuf.indexOf('\n')) !== -1) {
    const line = stdoutBuf.slice(0, nl).trim();
    stdoutBuf = stdoutBuf.slice(nl + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  }
});

let nextId = 1;
function rpc(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`RPC timeout for ${method}`));
    }, 20000);
    pending.set(id, {
      resolve: (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      reject: (e) => {
        clearTimeout(timer);
        reject(e);
      },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

try {
  const initRes = await rpc('initialize', {
    protocolVersion: '2025-11-21',
    capabilities: {},
    clientInfo: { name: 'self-test', version: '1.0.0' },
  });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
  assert.ok(initRes.capabilities?.resources);
  assert.ok(initRes.capabilities?.tools);

  const readRes = await rpc('resources/read', { uri: 'ui://plugin-switcher/app.html' });
  const html = readRes.contents?.[0]?.text || '';
  assert.equal(readRes.contents?.[0]?.mimeType, 'text/html;profile=mcp-app');
  assert.ok(html.startsWith('<!doctype html>'));
  const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
  assert.ok(scriptMatch);
  new vm.Script(scriptMatch[1]);

  const toolsList = await rpc('tools/list');
  const openTool = toolsList.tools.find((t) => t.name === 'open_plugin_switcher');
  assert.equal(openTool?._meta?.ui?.resourceUri, 'ui://plugin-switcher/app.html');
  const entrypoints = openTool?._meta?.['com.google.antigravity/ui']?.entrypoints || [];
  assert.ok(entrypoints.some((e) => e.type === 'aux_pane' && e.hideFloatingComposer === true));
  assert.ok(entrypoints.some((e) => e.type === 'global'));

  const openRes = await rpc('tools/call', { name: 'open_plugin_switcher', arguments: {} });
  assert.ok(!openRes.isError);

  assert.ok(!(await rpc('tools/call', { name: 'app_add_custom_project', arguments: { projectPath: tmpProject } })).isError);
  assert.ok(
    !(await rpc('tools/call', {
      name: 'app_set_project_pool_plugins',
      arguments: { projectPath: tmpProject, includeOnly: ['egm', 'conductor'] },
    })).isError,
  );
  const saved = JSON.parse(await fs.readFile(path.join(tmpProject, '.agents', 'plugins.json'), 'utf8'));
  assert.deepEqual(saved.inherits, [{ path: './shared.json' }]);
  assert.ok(saved.entries.some((e) => e.path === './local-extra'));
  assert.deepEqual(saved.entries.find((e) => e.path === '~/.gemini/plugin-pool')?.include_only, ['conductor', 'egm']);

  assert.equal(
    (await rpc('tools/call', { name: 'app_toggle_global_plugin', arguments: { dir: 'plugin-switcher', enabled: false } }))
      .isError,
    true,
  );
  assert.equal(
    (await rpc('tools/call', { name: 'app_move_plugin_scope', arguments: { dir: 'agy-fast', target: 'pool' } }))
      .isError,
    true,
  );

  // Verify default language is en and all 5 languages switch cleanly
  assert.equal(openRes.structuredContent.state.lang, 'en');
  for (const lang of ['zh', 'ja', 'es', 'fr', 'en']) {
    const langRes = await rpc('tools/call', { name: 'app_set_ui_prefs', arguments: { lang } });
    assert.ok(!langRes.isError, `Switching to ${lang} must succeed`);
    assert.equal(langRes.structuredContent.lang, lang);
  }

  console.log('ALL TESTS PASSED');
} finally {
  child.kill();
  await fs.rm(tmpRoot, { recursive: true, force: true });
}
