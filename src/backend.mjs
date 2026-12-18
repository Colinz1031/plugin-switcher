import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const SELF_PLUGIN_DIR = 'plugin-switcher';
export const PROTECTED_POOL_DIRS = new Set(['agy-fast', 'agy-powertools', SELF_PLUGIN_DIR]);
export const POOL_CONFIG_PATH = '~/.gemini/plugin-pool';

const SAFE_DIR_RE = /^[a-zA-Z0-9._-]+$/;
export const SUPPORTED_LANGS = new Set(['zh', 'en', 'ja', 'es', 'fr']);

const BUILTIN_PRESETS = [
  {
    id: 'builtin-minimal',
    labels: {
      zh: ['精简底座', '只保留加速与基础增强，Token 占用最低、缓存命中率最高'],
      en: ['Minimal Base', 'Core acceleration & powertools only — lowest context overhead'],
      ja: ['最小構成', '高速化と基本拡張のみ。コンテキスト消費を最小限に抑えます'],
      es: ['Base Mínima', 'Solo aceleración y herramientas base: menor consumo de contexto'],
      fr: ['Base Minimale', 'Accélération et outils de base uniquement — surcharge minimale'],
    },
    builtin: true,
    enabledDirs: ['agy-fast', 'agy-powertools', SELF_PLUGIN_DIR],
  },
  {
    id: 'builtin-coding',
    labels: {
      zh: ['工程开发', '编码规划、代码审查、最新文档查询与架构评审'],
      en: ['Engineering & Dev', 'Conductor, Context7, Ponytail, and EGM review suite'],
      ja: ['開発・設計', 'Conductor・Context7・Ponytail・EGM レビュー一式'],
      es: ['Ingeniería y Dev', 'Conductor, Context7, Ponytail y revisión EGM'],
      fr: ['Ingénierie & Dev', 'Conductor, Context7, Ponytail et revue EGM'],
    },
    builtin: true,
    enabledDirs: ['agy-fast', 'agy-powertools', SELF_PLUGIN_DIR, 'conductor', 'context7', 'ponytail', 'egm'],
  },
  {
    id: 'builtin-frontend',
    labels: {
      zh: ['前端与调试', '浏览器性能/无障碍/Cookie 调试与框架文档'],
      en: ['Frontend & DevTools', 'Chrome DevTools skills, Context7, and Ponytail'],
      ja: ['フロント・デバッグ', 'Chrome DevTools・Context7・Ponytail'],
      es: ['Frontend y DevTools', 'Habilidades de Chrome DevTools, Context7 y Ponytail'],
      fr: ['Frontend & DevTools', 'Outils Chrome DevTools, Context7 et Ponytail'],
    },
    builtin: true,
    enabledDirs: ['agy-fast', 'agy-powertools', SELF_PLUGIN_DIR, 'chrome-devtools-plugin', 'context7', 'ponytail'],
  },
  {
    id: 'builtin-research',
    labels: {
      zh: ['科研与写作', '学术文献检索、引用核查、Obsidian 笔记与文档审校'],
      en: ['Research & Obsidian', 'Scientific literature, Obsidian, and EGM document review'],
      ja: ['研究・執筆', '学術文献検索・引用チェック・Obsidian・EGM 文書レビュー'],
      es: ['Investigación y Obsidian', 'Literatura científica, Obsidian y revisión documental EGM'],
      fr: ['Recherche & Obsidian', 'Littérature scientifique, Obsidian et revue documentaire EGM'],
    },
    builtin: true,
    enabledDirs: [
      'agy-fast',
      'agy-powertools',
      SELF_PLUGIN_DIR,
      'scientific-literature',
      'science-overview',
      'obsidian',
      'egm',
    ],
  },
  {
    id: 'builtin-workspace',
    labels: {
      zh: ['知识库与办公', 'Obsidian 仓库、Google Drive、Gmail 与 Gemini API 开发'],
      en: ['Obsidian & Google', 'Obsidian, Google Drive, Gmail, and Gemini API tools'],
      ja: ['ナレッジ・Google連携', 'Obsidian・Google Drive・Gmail・Gemini API ツール'],
      es: ['Obsidian y Google', 'Herramientas de Obsidian, Google Drive, Gmail y Gemini API'],
      fr: ['Obsidian & Google', 'Outils Obsidian, Google Drive, Gmail et Gemini API'],
    },
    builtin: true,
    enabledDirs: ['agy-fast', 'agy-powertools', SELF_PLUGIN_DIR, 'obsidian', 'gdrive', 'gmail', 'gemini-api'],
  },
  {
    id: 'builtin-all',
    labels: {
      zh: ['全量开启', '启用当前全局目录下的全部已安装插件'],
      en: ['All Installed', 'Enable every plugin installed in global directory'],
      ja: ['すべて有効', 'グローバルディレクトリ内の全プラグインを有効化'],
      es: ['Todo Activado', 'Activa todos los plugins instalados en el directorio global'],
      fr: ['Tout Activer', 'Active tous les plugins installés dans le dossier global'],
    },
    builtin: true,
    matchAll: true,
    enabledDirs: [],
  },
];

let mutationTail = Promise.resolve();
export function serialized(fn) {
  const next = mutationTail.then(fn, fn);
  mutationTail = next.catch(() => {});
  return next;
}

export function getPaths(dataDirOverride) {
  const home = os.homedir();
  const configDir = path.join(home, '.gemini', 'config');
  const globalPluginsDir = path.join(configDir, 'plugins');
  const projectsDir = path.join(configDir, 'projects');
  const mcpConfigPath = path.join(configDir, 'mcp_config.json');
  const poolDir = path.join(home, '.gemini', 'plugin-pool');
  const dataDir =
    dataDirOverride && !dataDirOverride.includes('${PLUGIN_DATA}')
      ? path.resolve(dataDirOverride)
      : path.join(home, '.gemini', 'antigravity', 'plugin_data', SELF_PLUGIN_DIR);
  const statePath = path.join(dataDir, 'state.json');

  return {
    home,
    configDir,
    globalPluginsDir,
    projectsDir,
    mcpConfigPath,
    poolDir,
    dataDir,
    statePath,
  };
}

export function resolveAgyBinary() {
  if (process.env.AGY_BIN && fs.existsSync(process.env.AGY_BIN)) {
    return process.env.AGY_BIN;
  }
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const candidate = path.join(localAppData, 'agy', 'bin', 'agy.exe');
    if (fs.existsSync(candidate)) return candidate;
    return 'agy.exe';
  }
  const unixCandidates = [
    path.join(os.homedir(), '.local', 'bin', 'agy'),
    '/opt/homebrew/bin/agy',
    '/usr/local/bin/agy',
  ];
  for (const candidate of unixCandidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'agy';
}

function validatePluginDirName(dir) {
  if (typeof dir !== 'string' || !SAFE_DIR_RE.test(dir) || dir === '.' || dir === '..' || dir.startsWith('-')) {
    throw new Error(`Invalid plugin directory name: ${String(dir)}`);
  }
}

function normalizePathKey(p) {
  const resolved = path.resolve(p);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function decodeFolderUri(uri) {
  if (typeof uri !== 'string' || !uri.startsWith('file://')) return null;
  try {
    // Normalize Windows encoded drive colon like file:///c%3A/Users/...
    const normalized = uri.replace(/^file:\/\/\/([a-zA-Z])%3A/i, 'file:///$1:');
    return path.resolve(fileURLToPath(normalized));
  } catch {
    try {
      const stripped = decodeURIComponent(uri.replace(/^file:\/\/\//, ''));
      return path.resolve(stripped);
    } catch {
      return null;
    }
  }
}

function stripJsonc(text) {
  let out = '';
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inStr) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
      i++;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

async function readJsonSafe(filePath, fallback = null) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    const clean = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    return JSON.parse(stripJsonc(clean));
  } catch {
    return fallback;
  }
}

async function atomicWriteJson(filePath, data) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fsp.rename(tmpPath, filePath);
}

async function loadPersistentState(paths) {
  const raw = await readJsonSafe(paths.statePath, {});
  const state = raw && typeof raw === 'object' ? raw : {};
  return {
    lang: SUPPORTED_LANGS.has(state.lang) ? state.lang : 'en',
    customPresets: Array.isArray(state.customPresets) ? state.customPresets : [],
    customProjects: Array.isArray(state.customProjects) ? state.customProjects : [],
    projectPresetBindings:
      state.projectPresetBindings && typeof state.projectPresetBindings === 'object'
        ? state.projectPresetBindings
        : {},
  };
}

async function savePersistentState(paths, state) {
  await atomicWriteJson(paths.statePath, state);
}

async function runAgy(args) {
  const agyBin = resolveAgyBinary();
  try {
    const { stdout, stderr } = await execFileAsync(agyBin, args, {
      windowsHide: true,
      timeout: 20000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return { ok: true, agyBin, stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (err) {
    return {
      ok: false,
      agyBin,
      stdout: typeof err.stdout === 'string' ? err.stdout.trim() : '',
      stderr: typeof err.stderr === 'string' ? err.stderr.trim() : err.message,
      error: err.message,
    };
  }
}

async function scanPluginDirectoryMetadata(pluginDirPath, dirName) {
  const manifest = (await readJsonSafe(path.join(pluginDirPath, 'plugin.json'), {})) || {};
  const skills = [];
  const agents = [];
  const rules = [];
  const mcpServers = [];
  const hooks = [];

  try {
    const skillEntries = await fsp.readdir(path.join(pluginDirPath, 'skills'), { withFileTypes: true });
    for (const ent of skillEntries) {
      if (ent.isDirectory() && fs.existsSync(path.join(pluginDirPath, 'skills', ent.name, 'SKILL.md'))) {
        skills.push(ent.name);
      }
    }
  } catch {}

  try {
    const agentEntries = await fsp.readdir(path.join(pluginDirPath, 'agents'), { withFileTypes: true });
    for (const ent of agentEntries) {
      if (ent.isFile() && ent.name.endsWith('.md')) {
        agents.push(ent.name.replace(/\.md$/i, ''));
      }
    }
  } catch {}

  try {
    const ruleEntries = await fsp.readdir(path.join(pluginDirPath, 'rules'), { withFileTypes: true });
    for (const ent of ruleEntries) {
      if (ent.isFile() && ent.name.endsWith('.md')) {
        rules.push(ent.name);
      }
    }
  } catch {}

  const mcpJson = await readJsonSafe(path.join(pluginDirPath, 'mcp_config.json'), null);
  if (mcpJson?.mcpServers && typeof mcpJson.mcpServers === 'object') {
    mcpServers.push(...Object.keys(mcpJson.mcpServers));
  }

  const hooksJson = await readJsonSafe(path.join(pluginDirPath, 'hooks.json'), null);
  if (hooksJson && typeof hooksJson === 'object') {
    for (const [k, v] of Object.entries(hooksJson)) {
      if (v && typeof v === 'object' && v.enabled !== false) {
        hooks.push(k);
      }
    }
  }

  return {
    dir: dirName,
    name: typeof manifest.name === 'string' && manifest.name.trim() ? manifest.name.trim() : dirName,
    displayName:
      typeof manifest.displayName === 'string' && manifest.displayName.trim()
        ? manifest.displayName.trim()
        : typeof manifest.name === 'string' && manifest.name.trim()
          ? manifest.name.trim()
          : dirName,
    description: typeof manifest.description === 'string' ? manifest.description.trim() : '',
    version: typeof manifest.version === 'string' ? manifest.version.trim() : '',
    path: pluginDirPath,
    skills,
    agents,
    rules,
    mcpServers,
    hooks,
  };
}

async function listGlobalPlugins(paths) {
  const res = await runAgy(['plugin', 'list', '--json']);
  let agyAvailable = res.ok;
  let parsed = [];

  if (res.ok && res.stdout) {
    try {
      const data = JSON.parse(res.stdout);
      if (Array.isArray(data)) parsed = data;
    } catch {
      agyAvailable = false;
    }
  }

  // Fallback to disk scan if agy CLI is unavailable
  if (!agyAvailable) {
    const diskPlugins = [];
    try {
      const entries = await fsp.readdir(paths.globalPluginsDir, { withFileTypes: true });
      for (const ent of entries) {
        if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
        const full = path.join(paths.globalPluginsDir, ent.name);
        if (!fs.existsSync(path.join(full, 'plugin.json'))) continue;
        const meta = await scanPluginDirectoryMetadata(full, ent.name);
        diskPlugins.push({
          ...meta,
          enabled: true,
          source: 'disk-fallback',
          isSelf: ent.name === SELF_PLUGIN_DIR,
          isProtected: PROTECTED_POOL_DIRS.has(ent.name),
          scope: 'global',
        });
      }
    } catch {}
    diskPlugins.sort((a, b) => a.dir.localeCompare(b.dir));
    return { agyAvailable: false, agyBin: res.agyBin, agyError: res.stderr || res.error || '', plugins: diskPlugins };
  }

  const enriched = await Promise.all(
    parsed.map(async (item) => {
      const pluginPath = item.path || path.join(paths.globalPluginsDir, item.name);
      const dir = path.basename(pluginPath);
      const manifest = (await readJsonSafe(path.join(pluginPath, 'plugin.json'), {})) || {};
      return {
        dir,
        name: typeof manifest.name === 'string' && manifest.name.trim() ? manifest.name.trim() : item.name || dir,
        displayName:
          typeof manifest.displayName === 'string' && manifest.displayName.trim()
            ? manifest.displayName.trim()
            : item.name || dir,
        description: typeof manifest.description === 'string' ? manifest.description.trim() : '',
        version: item.version || (typeof manifest.version === 'string' ? manifest.version : ''),
        source: item.source || 'local',
        enabled: item.enabled !== false,
        path: pluginPath,
        skills: Array.isArray(item.skills) ? item.skills : [],
        agents: Array.isArray(item.agents) ? item.agents : [],
        rules: Array.isArray(item.rules) ? item.rules : [],
        mcpServers: Array.isArray(item.mcpServers) ? item.mcpServers : [],
        hooks: Array.isArray(item.hooks) ? item.hooks : [],
        isSelf: dir === SELF_PLUGIN_DIR,
        isProtected: PROTECTED_POOL_DIRS.has(dir),
        scope: 'global',
      };
    }),
  );

  enriched.sort((a, b) => a.dir.localeCompare(b.dir));
  return { agyAvailable: true, agyBin: res.agyBin, agyError: '', plugins: enriched };
}

async function listPoolPlugins(paths) {
  const plugins = [];
  if (!fs.existsSync(paths.poolDir)) return plugins;

  try {
    const entries = await fsp.readdir(paths.poolDir, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
      const full = path.join(paths.poolDir, ent.name);
      if (!fs.existsSync(path.join(full, 'plugin.json'))) continue;
      const meta = await scanPluginDirectoryMetadata(full, ent.name);
      plugins.push({
        ...meta,
        enabled: true,
        source: 'pool',
        isSelf: false,
        isProtected: false,
        scope: 'pool',
      });
    }
  } catch {}

  plugins.sort((a, b) => a.dir.localeCompare(b.dir));
  return plugins;
}

function isPoolEntryPath(entryPath, paths) {
  if (typeof entryPath !== 'string') return false;
  const trimmed = entryPath.trim().replace(/\\/g, '/').replace(/\/+$/, '');
  if (trimmed === POOL_CONFIG_PATH) return true;
  if (trimmed.startsWith('~/')) {
    const expanded = path.join(paths.home, trimmed.slice(2));
    return normalizePathKey(expanded) === normalizePathKey(paths.poolDir);
  }
  try {
    return normalizePathKey(entryPath) === normalizePathKey(paths.poolDir);
  } catch {
    return false;
  }
}

async function readProjectPluginsJsonInfo(projectPath, paths) {
  const configPath = path.join(projectPath, '.agents', 'plugins.json');
  const localPluginsDir = path.join(projectPath, '.agents', 'plugins');

  const localPlugins = [];
  try {
    const ents = await fsp.readdir(localPluginsDir, { withFileTypes: true });
    for (const ent of ents) {
      if (ent.isDirectory() && fs.existsSync(path.join(localPluginsDir, ent.name, 'plugin.json'))) {
        localPlugins.push(ent.name);
      }
    }
  } catch {}

  const exists = fs.existsSync(configPath);
  if (!exists) {
    return {
      configPath,
      hasPluginsJson: false,
      poolIncluded: [],
      poolAllIncluded: false,
      otherEntriesCount: 0,
      inheritsCount: 0,
      localPlugins,
      rawJson: null,
    };
  }

  const parsed = await readJsonSafe(configPath, null);
  const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
  const inherits = Array.isArray(parsed?.inherits) ? parsed.inherits : [];

  let poolIncluded = [];
  let poolAllIncluded = false;
  let otherEntriesCount = 0;

  for (const entry of entries) {
    if (entry && isPoolEntryPath(entry.path, paths)) {
      if (Array.isArray(entry.include_only)) {
        poolIncluded = [...new Set(entry.include_only.filter((x) => typeof x === 'string'))];
      } else {
        poolAllIncluded = true;
      }
    } else if (entry) {
      otherEntriesCount++;
    }
  }

  return {
    configPath,
    hasPluginsJson: true,
    poolIncluded,
    poolAllIncluded,
    otherEntriesCount,
    inheritsCount: inherits.length,
    localPlugins,
    rawJson: parsed,
  };
}

async function discoverProjects(paths, persistentState) {
  const seen = new Map();

  // 1. Discover official Antigravity projects from ~/.gemini/config/projects/*.json
  try {
    const files = await fsp.readdir(paths.projectsDir, { withFileTypes: true });
    for (const file of files) {
      if (!file.isFile() || !file.name.endsWith('.json')) continue;
      const data = await readJsonSafe(path.join(paths.projectsDir, file.name), null);
      if (!data || data.sidecar) continue;

      const resources = Array.isArray(data.projectResources?.resources) ? data.projectResources.resources : [];
      let folderPath = null;
      for (const r of resources) {
        const uri = r?.gitFolder?.folderUri || r?.localFolder?.folderUri || r?.folderUri;
        const decoded = decodeFolderUri(uri);
        if (decoded) {
          folderPath = decoded;
          break;
        }
      }
      if (!folderPath) continue;

      const key = normalizePathKey(folderPath);
      if (!seen.has(key)) {
        seen.set(key, {
          id: data.id || file.name.replace(/\.json$/i, ''),
          name: data.name || path.basename(folderPath),
          path: folderPath,
          source: 'antigravity',
        });
      }
    }
  } catch {}

  // 2. Merge user-added custom projects
  for (const custom of persistentState.customProjects) {
    if (!custom || typeof custom.path !== 'string' || !custom.path.trim()) continue;
    const resolved = path.resolve(custom.path.trim());
    const key = normalizePathKey(resolved);
    if (!seen.has(key)) {
      seen.set(key, {
        id: `custom-${key}`,
        name: (typeof custom.name === 'string' && custom.name.trim()) || path.basename(resolved),
        path: resolved,
        source: 'custom',
      });
    }
  }

  const projects = [];
  for (const proj of seen.values()) {
    let exists = false;
    try {
      exists = fs.statSync(proj.path).isDirectory();
    } catch {}
    const cfg = exists
      ? await readProjectPluginsJsonInfo(proj.path, paths)
      : {
          configPath: path.join(proj.path, '.agents', 'plugins.json'),
          hasPluginsJson: false,
          poolIncluded: [],
          poolAllIncluded: false,
          otherEntriesCount: 0,
          inheritsCount: 0,
          localPlugins: [],
        };
    const key = normalizePathKey(proj.path);
    projects.push({
      id: proj.id,
      name: proj.name,
      path: proj.path,
      source: proj.source,
      exists,
      configPath: cfg.configPath,
      hasPluginsJson: cfg.hasPluginsJson,
      poolIncluded: cfg.poolIncluded,
      poolAllIncluded: cfg.poolAllIncluded,
      otherEntriesCount: cfg.otherEntriesCount,
      inheritsCount: cfg.inheritsCount,
      localPlugins: cfg.localPlugins,
      assignedPresetId: persistentState.projectPresetBindings[key] || null,
    });
  }

  projects.sort((a, b) => {
    if (a.source !== b.source) return a.source === 'antigravity' ? -1 : 1;
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  return projects;
}

async function listStandaloneMcpServers(paths) {
  const json = await readJsonSafe(paths.mcpConfigPath, null);
  const servers = json?.mcpServers && typeof json.mcpServers === 'object' ? json.mcpServers : {};
  return Object.entries(servers).map(([name, cfg]) => ({
    name,
    command: cfg?.command || cfg?.serverUrl || cfg?.url || '',
    disabled: Boolean(cfg?.disabled),
  }));
}

function buildPresetsList(globalPlugins, persistentState) {
  const installedDirs = new Set(globalPlugins.map((p) => p.dir));
  const allDirs = [...installedDirs].sort();

  const builtins = BUILTIN_PRESETS.filter((p) => {
    if (p.matchAll || p.id === 'builtin-minimal') return true;
    // Skip domain presets when none of their domain plugins are installed
    return p.enabledDirs.some((d) => !PROTECTED_POOL_DIRS.has(d) && installedDirs.has(d));
  }).map((p) => {
    const resolvedDirs = p.matchAll
      ? allDirs
      : [...new Set(p.enabledDirs.filter((d) => installedDirs.has(d)).concat(installedDirs.has(SELF_PLUGIN_DIR) ? [SELF_PLUGIN_DIR] : []))];
    return {
      id: p.id,
      name: p.labels.en[0],
      description: p.labels.en[1],
      labels: p.labels,
      builtin: true,
      enabledDirs: resolvedDirs,
    };
  });

  const customs = persistentState.customPresets
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
    .map((p) => ({
      id: p.id,
      name: p.name,
      description: typeof p.description === 'string' ? p.description : '',
      builtin: false,
      enabledDirs: Array.isArray(p.enabledDirs) ? p.enabledDirs.filter((d) => typeof d === 'string') : [],
    }));

  return [...builtins, ...customs];
}

function computeStats(globalPlugins, poolPlugins, standaloneMcpServers) {
  const enabledGlobal = globalPlugins.filter((p) => p.enabled);
  const sum = (list, key) => list.reduce((acc, p) => acc + (Array.isArray(p[key]) ? p[key].length : 0), 0);
  return {
    totalGlobal: globalPlugins.length,
    enabledGlobal: enabledGlobal.length,
    disabledGlobal: globalPlugins.length - enabledGlobal.length,
    totalPool: poolPlugins.length,
    activeSkills: sum(enabledGlobal, 'skills'),
    activeRules: sum(enabledGlobal, 'rules'),
    activeAgents: sum(enabledGlobal, 'agents'),
    activeMcpServers: sum(enabledGlobal, 'mcpServers') + standaloneMcpServers.filter((s) => !s.disabled).length,
    activeHooks: sum(enabledGlobal, 'hooks'),
  };
}

export async function getFullState(dataDirOverride) {
  const paths = getPaths(dataDirOverride);
  const persistentState = await loadPersistentState(paths);
  const [globalResult, poolPlugins, standaloneMcpServers] = await Promise.all([
    listGlobalPlugins(paths),
    listPoolPlugins(paths),
    listStandaloneMcpServers(paths),
  ]);
  const projects = await discoverProjects(paths, persistentState);
  const presets = buildPresetsList(globalResult.plugins, persistentState);
  const stats = computeStats(globalResult.plugins, poolPlugins, standaloneMcpServers);

  return {
    lang: persistentState.lang,
    agyAvailable: globalResult.agyAvailable,
    agyError: globalResult.agyError,
    globalPluginsDir: paths.globalPluginsDir,
    poolDir: paths.poolDir,
    poolConfigPath: POOL_CONFIG_PATH,
    selfPluginDir: SELF_PLUGIN_DIR,
    globalPlugins: globalResult.plugins,
    poolPlugins,
    projects,
    presets,
    standaloneMcpServers,
    stats,
    updatedAt: new Date().toISOString(),
  };
}

export async function toggleGlobalPlugin(dataDirOverride, { dir, enabled }) {
  return serialized(async () => {
    validatePluginDirName(dir);
    if (dir === SELF_PLUGIN_DIR && !enabled) {
      throw new Error('Cannot disable plugin-switcher from inside itself (prevents locking out the UI).');
    }
    const subcmd = enabled ? 'enable' : 'disable';
    const res = await runAgy(['plugin', subcmd, dir]);
    if (!res.ok) {
      throw new Error(`agy plugin ${subcmd} ${dir} failed: ${res.stderr || res.error}`);
    }
    const state = await getFullState(dataDirOverride);
    return {
      action: `${subcmd}:${dir}`,
      changed: [{ dir, enabled }],
      state,
    };
  });
}

export async function applyPreset(dataDirOverride, { presetId }) {
  return serialized(async () => {
    const before = await getFullState(dataDirOverride);
    const preset = before.presets.find((p) => p.id === presetId);
    if (!preset) {
      throw new Error(`Preset not found: ${presetId}`);
    }

    const desiredSet = new Set(preset.enabledDirs);
    desiredSet.add(SELF_PLUGIN_DIR);

    const changed = [];
    const errors = [];

    for (const plugin of before.globalPlugins) {
      if (plugin.dir === SELF_PLUGIN_DIR) continue;
      const shouldEnable = desiredSet.has(plugin.dir);
      if (plugin.enabled === shouldEnable) continue;
      const subcmd = shouldEnable ? 'enable' : 'disable';
      const res = await runAgy(['plugin', subcmd, plugin.dir]);
      if (res.ok) {
        changed.push({ dir: plugin.dir, enabled: shouldEnable });
      } else {
        errors.push(`${plugin.dir}: ${res.stderr || res.error}`);
      }
    }

    const state = await getFullState(dataDirOverride);
    return {
      presetId,
      presetName: preset.name,
      changed,
      errors,
      state,
    };
  });
}

export async function saveCustomPreset(dataDirOverride, { id, name, description, enabledDirs }) {
  return serialized(async () => {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (!cleanName) throw new Error('Preset name is required.');
    const cleanDirs = [...new Set((Array.isArray(enabledDirs) ? enabledDirs : []).filter((d) => SAFE_DIR_RE.test(d)))];
    if (!cleanDirs.includes(SELF_PLUGIN_DIR)) cleanDirs.push(SELF_PLUGIN_DIR);

    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    const presetId = id && !id.startsWith('builtin-') ? id : `custom-${Date.now()}`;
    const entry = {
      id: presetId,
      name: cleanName.slice(0, 48),
      description: typeof description === 'string' ? description.trim().slice(0, 140) : '',
      enabledDirs: cleanDirs,
    };

    const idx = ps.customPresets.findIndex((p) => p.id === presetId);
    if (idx >= 0) {
      ps.customPresets[idx] = entry;
    } else {
      ps.customPresets.push(entry);
    }
    await savePersistentState(paths, ps);

    return { preset: entry, state: await getFullState(dataDirOverride) };
  });
}

export async function deleteCustomPreset(dataDirOverride, { id }) {
  return serialized(async () => {
    if (!id || id.startsWith('builtin-')) {
      throw new Error('Built-in presets cannot be deleted.');
    }
    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    ps.customPresets = ps.customPresets.filter((p) => p.id !== id);
    for (const [k, v] of Object.entries(ps.projectPresetBindings)) {
      if (v === id) delete ps.projectPresetBindings[k];
    }
    await savePersistentState(paths, ps);
    return { deletedId: id, state: await getFullState(dataDirOverride) };
  });
}

async function assertRegisteredProject(paths, persistentState, projectPath) {
  const projects = await discoverProjects(paths, persistentState);
  const targetKey = normalizePathKey(projectPath);
  const match = projects.find((p) => normalizePathKey(p.path) === targetKey);
  if (!match) {
    throw new Error(`Project is not registered in Antigravity or custom projects: ${projectPath}`);
  }
  if (!match.exists) {
    throw new Error(`Project directory does not exist on disk: ${match.path}`);
  }
  return match;
}

export async function setProjectPoolPlugins(dataDirOverride, { projectPath, includeOnly }) {
  return serialized(async () => {
    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    const proj = await assertRegisteredProject(paths, ps, projectPath);

    const cleanInclude = [
      ...new Set(
        (Array.isArray(includeOnly) ? includeOnly : []).filter((d) => {
          validatePluginDirName(d);
          return true;
        }),
      ),
    ].sort();

    const configPath = path.join(proj.path, '.agents', 'plugins.json');
    const existed = fs.existsSync(configPath);
    const existing = existed ? (await readJsonSafe(configPath, {})) || {} : {};

    const nextDoc = { ...existing };
    const existingEntries = Array.isArray(existing.entries) ? existing.entries : [];
    const preservedEntries = existingEntries.filter((e) => !(e && isPoolEntryPath(e.path, paths)));

    if (cleanInclude.length > 0) {
      nextDoc.entries = [
        ...preservedEntries,
        {
          path: POOL_CONFIG_PATH,
          include_only: cleanInclude,
        },
      ];
      await atomicWriteJson(configPath, nextDoc);
    } else if (existed) {
      nextDoc.entries = preservedEntries;
      await atomicWriteJson(configPath, nextDoc);
    }

    const state = await getFullState(dataDirOverride);
    return {
      projectPath: proj.path,
      configPath,
      includeOnly: cleanInclude,
      state,
    };
  });
}

export async function inspectProjectConfig(dataDirOverride, { projectPath }) {
  const paths = getPaths(dataDirOverride);
  const ps = await loadPersistentState(paths);
  const proj = await assertRegisteredProject(paths, ps, projectPath);
  const configPath = path.join(proj.path, '.agents', 'plugins.json');
  let exists = fs.existsSync(configPath);
  let content = '';
  if (exists) {
    content = await fsp.readFile(configPath, 'utf8');
  }
  return {
    projectPath: proj.path,
    configPath,
    exists,
    content,
  };
}

export async function bindProjectPreset(dataDirOverride, { projectPath, presetId }) {
  return serialized(async () => {
    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    const proj = await assertRegisteredProject(paths, ps, projectPath);
    const key = normalizePathKey(proj.path);
    if (presetId) {
      ps.projectPresetBindings[key] = presetId;
    } else {
      delete ps.projectPresetBindings[key];
    }
    await savePersistentState(paths, ps);
    return { projectPath: proj.path, presetId: presetId || null, state: await getFullState(dataDirOverride) };
  });
}

export async function addCustomProject(dataDirOverride, { projectPath, name }) {
  return serialized(async () => {
    if (typeof projectPath !== 'string' || !projectPath.trim()) {
      throw new Error('Project folder path is required.');
    }
    const resolved = path.resolve(projectPath.trim());
    let stat;
    try {
      stat = await fsp.stat(resolved);
    } catch {
      throw new Error(`Directory not found: ${resolved}`);
    }
    if (!stat.isDirectory()) {
      throw new Error(`Path is not a directory: ${resolved}`);
    }

    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    const key = normalizePathKey(resolved);
    const exists = ps.customProjects.some((p) => normalizePathKey(p.path) === key);
    if (!exists) {
      ps.customProjects.push({
        path: resolved,
        name: (typeof name === 'string' && name.trim()) || path.basename(resolved),
      });
      await savePersistentState(paths, ps);
    }
    return { addedPath: resolved, state: await getFullState(dataDirOverride) };
  });
}

export async function removeCustomProject(dataDirOverride, { projectPath }) {
  return serialized(async () => {
    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    const key = normalizePathKey(projectPath);
    ps.customProjects = ps.customProjects.filter((p) => normalizePathKey(p.path) !== key);
    delete ps.projectPresetBindings[key];
    await savePersistentState(paths, ps);
    return { removedPath: projectPath, state: await getFullState(dataDirOverride) };
  });
}

async function moveDirectorySafe(src, dest) {
  await fsp.mkdir(path.dirname(dest), { recursive: true });
  try {
    await fsp.rename(src, dest);
  } catch (err) {
    if (err.code === 'EXDEV') {
      await fsp.cp(src, dest, { recursive: true });
      await fsp.rm(src, { recursive: true, force: true });
    } else {
      throw err;
    }
  }
}

export async function movePluginScope(dataDirOverride, { dir, target }) {
  return serialized(async () => {
    validatePluginDirName(dir);
    if (PROTECTED_POOL_DIRS.has(dir)) {
      throw new Error(`Protected core plugin "${dir}" cannot be moved out of global plugins.`);
    }
    if (target !== 'pool' && target !== 'global') {
      throw new Error(`Invalid target scope: ${target}`);
    }

    const paths = getPaths(dataDirOverride);
    const globalPath = path.join(paths.globalPluginsDir, dir);
    const poolPath = path.join(paths.poolDir, dir);

    if (target === 'pool') {
      if (!fs.existsSync(globalPath)) {
        throw new Error(`Global plugin not found: ${dir}`);
      }
      if (fs.existsSync(poolPath)) {
        throw new Error(`Plugin "${dir}" already exists in pool directory.`);
      }
      await moveDirectorySafe(globalPath, poolPath);
    } else {
      if (!fs.existsSync(poolPath)) {
        throw new Error(`Pool plugin not found: ${dir}`);
      }
      if (fs.existsSync(globalPath)) {
        throw new Error(`Plugin "${dir}" already exists in global plugins directory.`);
      }
      await moveDirectorySafe(poolPath, globalPath);

      // Clean moved plugin out of known projects' pool include_only lists to avoid stale references
      const ps = await loadPersistentState(paths);
      const projects = await discoverProjects(paths, ps);
      for (const proj of projects) {
        if (proj.exists && proj.poolIncluded.includes(dir)) {
          const remaining = proj.poolIncluded.filter((d) => d !== dir);
          const configPath = path.join(proj.path, '.agents', 'plugins.json');
          const existing = (await readJsonSafe(configPath, {})) || {};
          const preserved = (Array.isArray(existing.entries) ? existing.entries : []).filter(
            (e) => !(e && isPoolEntryPath(e.path, paths)),
          );
          const nextDoc = {
            ...existing,
            entries:
              remaining.length > 0
                ? [...preserved, { path: POOL_CONFIG_PATH, include_only: remaining }]
                : preserved,
          };
          await atomicWriteJson(configPath, nextDoc);
        }
      }
    }

    return {
      dir,
      target,
      state: await getFullState(dataDirOverride),
    };
  });
}

export async function setUiPrefs(dataDirOverride, { lang }) {
  return serialized(async () => {
    const paths = getPaths(dataDirOverride);
    const ps = await loadPersistentState(paths);
    if (SUPPORTED_LANGS.has(lang)) {
      ps.lang = lang;
    }
    await savePersistentState(paths, ps);
    return { lang: ps.lang, state: await getFullState(dataDirOverride) };
  });
}
