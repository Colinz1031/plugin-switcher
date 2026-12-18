# Antigravity Plugin Switcher

An official **MCP App** plugin for **Google Antigravity 2.0** that gives you a visual panel to switch plugins by project, apply one-click global presets, and manage a shared per-project plugin pool — without modifying Antigravity binaries or hand-editing `config.json`.

> **中文简介**：Antigravity 2.0 官方规范 MCP App 可视化插件开关面板，支持按项目勾选 `.agents/plugins.json`、一键切换全局情景预设、管理共享插件池，默认中文，支持中文 / English / 日本語 / Español / Français 五语切换与原生明暗主题自适应。

## Features

- **Projects Tab**: Auto-discovers Antigravity projects from `~/.gemini/config/projects/`, lets you add custom folders, bind a favorite preset per project, and toggle per-project plugins in `<project>/.agents/plugins.json` (preserving any existing `inherits` or custom `entries`).
- **Global & Presets Tab**: Toggle global plugins via the official `agy plugin enable/disable` CLI, switch one-click presets, save custom presets, monitor active skills/rules/agents/MCP load, and view standalone `mcp_config.json` servers read-only.
- **Plugin Pool Tab**: Move optional plugins between `~/.gemini/config/plugins/` and `~/.gemini/plugin-pool/` with confirmation so each project only loads the plugins it checks. Core plugins (`agy-fast`, `agy-powertools`, `plugin-switcher`) are protected from accidental move or self-disable.
- **Native Integration**: Opens in the left sidebar (`global`), the right side pane `+` menu (`aux_pane`), or via chat (`open_plugin_switcher`). Internal UI actions use `visibility: ["app"]` so they stay hidden from the model and add minimal prompt overhead.

## Requirements

- **Google Antigravity 2.0+** (`agy` CLI available on `PATH` or default install location)
- **Node.js 20+** (`node` on `PATH`)

## Install

Prebuilt `dist/server.mjs` and `dist/app.html` are committed in the repository, so no build step is needed:

```bash
agy plugin install https://github.com/Colinz1031/plugin-switcher
```

Or install manually without Git:

1. Download the repository ZIP from GitHub and extract it.
2. Copy the extracted folder to `~/.gemini/config/plugins/plugin-switcher` (or run `agy plugin install <extracted-folder>`).
3. Restart Antigravity to surface the **Plugin Switcher** sidebar and side-pane `+` menu entrypoints.

## How Per-Project Isolation Works

Antigravity's `.agents/plugins.json` cannot exclude plugins kept in global `~/.gemini/config/plugins/`. To isolate scene-specific plugins per project without duplicating files:

1. Keep core base plugins in `~/.gemini/config/plugins/`.
2. In the **Plugin Pool** tab, move optional plugins to `~/.gemini/plugin-pool/`.
3. In the **Projects** tab, check which pool plugins each project should load — Plugin Switcher writes:

```json
{
  "entries": [
    {
      "path": "~/.gemini/plugin-pool",
      "include_only": ["conductor", "egm"]
    }
  ]
}
```

## Privacy & File Scope

- **Network**: None. Strict default MCP App CSP (`default-src 'none'`); single self-contained HTML bundle.
- **Reads**: `~/.gemini/config/projects/*.json`, `~/.gemini/config/mcp_config.json` (read-only), plugin manifests in `~/.gemini/config/plugins/` and `~/.gemini/plugin-pool/`, and `<project>/.agents/plugins.json`. Never reads or hand-edits `~/.gemini/config/config.json`.
- **Writes**: Plugin state via `agy plugin enable/disable`, `<project>/.agents/plugins.json` for registered projects only, optional moves between `~/.gemini/config/plugins/` and `~/.gemini/plugin-pool/` only on explicit confirmation, and UI preferences/presets in `${PLUGIN_DATA}/state.json`.

## Development

```bash
npm install
npm run build   # bundles dist/server.mjs and single-file dist/app.html
npm test        # runs stdio MCP handshake, manifest, and .agents/plugins.json E2E checks
npm run deploy  # copies runtime plugin files to ~/.gemini/config/plugins/plugin-switcher
```

## Uninstall

Disable or uninstall **Plugin Switcher** from **Plugins → Installed** (or run `agy plugin uninstall plugin-switcher`). If you moved any plugins to `~/.gemini/plugin-pool/`, move them back to global from the **Plugin Pool** tab first.

## License

[MIT](./LICENSE)
