import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import {
  addCustomProject,
  applyPreset,
  bindProjectPreset,
  deleteCustomPreset,
  getFullState,
  inspectProjectConfig,
  movePluginScope,
  removeCustomProject,
  saveCustomPreset,
  setProjectPoolPlugins,
  setUiPrefs,
  toggleGlobalPlugin,
} from './backend.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_URI = 'ui://plugin-switcher/app.html';

function parseDataDirArg(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--data-dir=')) {
      return arg.slice('--data-dir='.length);
    }
    if (arg === '--data-dir' && argv[i + 1]) {
      return argv[i + 1];
    }
  }
  return process.env.PLUGIN_SWITCHER_DATA_DIR || '';
}

const DATA_DIR = parseDataDirArg(process.argv.slice(2));

async function readAppHtml() {
  const htmlPath = process.env.PLUGIN_SWITCHER_APP_HTML || path.join(__dirname, 'app.html');
  return fs.readFile(htmlPath, 'utf8');
}

function makeAppResponse(summaryText, structuredContent) {
  return {
    content: [{ type: 'text', text: summaryText }],
    structuredContent,
  };
}

function makeErrorResponse(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [{ type: 'text', text: `Error: ${msg}` }],
    structuredContent: { ok: false, error: msg },
  };
}

const server = new McpServer({
  name: 'plugin-switcher',
  version: '1.0.0',
});

// UI Resource (fetched fresh on every open)
registerAppResource(
  server,
  'Plugin Switcher App',
  APP_URI,
  {
    description: 'Interactive project and preset plugin switcher UI for Antigravity',
    mimeType: RESOURCE_MIME_TYPE,
    _meta: {
      ui: {
        prefersBorder: false,
      },
    },
  },
  async () => {
    const html = await readAppHtml();
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: {
            ui: {
              prefersBorder: false,
            },
          },
        },
      ],
    };
  },
);

// Primary entrypoint tool (Sidebar global + Side Pane aux_pane + callable in chat)
registerAppTool(
  server,
  'open_plugin_switcher',
  {
    title: 'Plugin Switcher',
    description:
      'Open the visual Plugin Switcher panel to manage Antigravity plugins per project (.agents/plugins.json), switch global presets, or move optional plugins into the shared plugin pool.',
    inputSchema: {
      tab: z.enum(['projects', 'global', 'pool']).optional().describe('Initial view tab'),
      projectPath: z.string().optional().describe('Optional project folder path to focus'),
    },
    _meta: {
      ui: {
        resourceUri: APP_URI,
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Plugin Switcher', hideFloatingComposer: true },
          { type: 'global', title: 'Plugin Switcher' },
        ],
      },
    },
  },
  async (args = {}) => {
    try {
      const state = await getFullState(DATA_DIR);
      const summary = [
        `Plugin Switcher ready.`,
        `Global plugins: ${state.stats.enabledGlobal}/${state.stats.totalGlobal} enabled`,
        `(${state.stats.activeSkills} skills, ${state.stats.activeRules} rules, ${state.stats.activeAgents} agents, ${state.stats.activeMcpServers} MCP servers).`,
        `Shared pool: ${state.stats.totalPool} plugins. Projects: ${state.projects.length}.`,
      ].join(' ');
      return makeAppResponse(summary, {
        initialTab: args.tab || 'projects',
        focusProjectPath: args.projectPath || null,
        state,
      });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

const APP_ONLY_META = {
  ui: {
    visibility: ['app'],
  },
};

registerAppTool(
  server,
  'app_get_state',
  {
    title: 'Refresh Plugin Switcher State',
    description: 'Internal UI tool to refresh projects, presets, global plugins, and pool plugins.',
    inputSchema: {},
    _meta: APP_ONLY_META,
  },
  async () => {
    try {
      const state = await getFullState(DATA_DIR);
      return makeAppResponse('State refreshed.', { ok: true, state });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_toggle_global_plugin',
  {
    title: 'Toggle Global Plugin',
    description: 'Internal UI tool to enable or disable a global plugin via agy plugin CLI.',
    inputSchema: {
      dir: z.string(),
      enabled: z.boolean(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ dir, enabled }) => {
    try {
      const result = await toggleGlobalPlugin(DATA_DIR, { dir, enabled });
      return makeAppResponse(`${dir} -> ${enabled ? 'enabled' : 'disabled'}`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_apply_preset',
  {
    title: 'Apply Global Preset',
    description: 'Internal UI tool to apply a plugin preset via agy plugin enable/disable.',
    inputSchema: {
      presetId: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ presetId }) => {
    try {
      const result = await applyPreset(DATA_DIR, { presetId });
      return makeAppResponse(`Applied preset ${result.presetName} (${result.changed.length} changed).`, {
        ok: true,
        ...result,
      });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_save_preset',
  {
    title: 'Save Custom Preset',
    description: 'Internal UI tool to create or update a custom plugin preset.',
    inputSchema: {
      id: z.string().optional(),
      name: z.string(),
      description: z.string().optional(),
      enabledDirs: z.array(z.string()),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await saveCustomPreset(DATA_DIR, args);
      return makeAppResponse(`Saved preset ${result.preset.name}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_delete_preset',
  {
    title: 'Delete Custom Preset',
    description: 'Internal UI tool to delete a user-created preset.',
    inputSchema: {
      id: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ id }) => {
    try {
      const result = await deleteCustomPreset(DATA_DIR, { id });
      return makeAppResponse(`Deleted preset ${id}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_set_project_pool_plugins',
  {
    title: 'Save Project Pool Plugins',
    description: 'Internal UI tool to update include_only in <project>/.agents/plugins.json.',
    inputSchema: {
      projectPath: z.string(),
      includeOnly: z.array(z.string()),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await setProjectPoolPlugins(DATA_DIR, args);
      return makeAppResponse(`Updated ${result.configPath}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_inspect_project_config',
  {
    title: 'Inspect Project plugins.json',
    description: 'Internal UI tool to preview raw <project>/.agents/plugins.json contents.',
    inputSchema: {
      projectPath: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await inspectProjectConfig(DATA_DIR, args);
      return makeAppResponse(`Read ${result.configPath}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_bind_project_preset',
  {
    title: 'Bind Preset to Project',
    description: 'Internal UI tool to save a favorite global preset binding for a project.',
    inputSchema: {
      projectPath: z.string(),
      presetId: z.string().nullable(),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await bindProjectPreset(DATA_DIR, args);
      return makeAppResponse(`Updated preset binding for ${result.projectPath}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_add_custom_project',
  {
    title: 'Add Custom Project Path',
    description: 'Internal UI tool to register an extra local directory in the Projects list.',
    inputSchema: {
      projectPath: z.string(),
      name: z.string().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await addCustomProject(DATA_DIR, args);
      return makeAppResponse(`Added project ${result.addedPath}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_remove_custom_project',
  {
    title: 'Remove Custom Project Path',
    description: 'Internal UI tool to remove a custom directory from the Projects list.',
    inputSchema: {
      projectPath: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await removeCustomProject(DATA_DIR, args);
      return makeAppResponse(`Removed project ${result.removedPath}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_move_plugin_scope',
  {
    title: 'Move Plugin Between Global and Pool',
    description: 'Internal UI tool to move an optional plugin between ~/.gemini/config/plugins and ~/.gemini/plugin-pool.',
    inputSchema: {
      dir: z.string(),
      target: z.enum(['pool', 'global']),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await movePluginScope(DATA_DIR, args);
      return makeAppResponse(`Moved ${result.dir} to ${result.target}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

registerAppTool(
  server,
  'app_set_ui_prefs',
  {
    title: 'Update UI Preferences',
    description: 'Internal UI tool to persist UI language preference.',
    inputSchema: {
      lang: z.enum(['zh', 'en', 'ja', 'es', 'fr']),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    try {
      const result = await setUiPrefs(DATA_DIR, args);
      return makeAppResponse(`Language set to ${result.lang}.`, { ok: true, ...result });
    } catch (err) {
      return makeErrorResponse(err);
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
