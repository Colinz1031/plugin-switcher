import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const LANG_OPTIONS = [
  ['zh', '中文'],
  ['en', 'English'],
  ['ja', '日本語'],
  ['es', 'Español'],
  ['fr', 'Français'],
];

const TEXT = {
  zh: {
    title: 'Plugin Switcher',
    subtitle: '项目级插件隔离 & 情景预设面板',
    refresh: '刷新',
    loading: '正在加载 Antigravity 插件与项目信息…',
    tabProjects: '项目视图',
    tabGlobal: '全局与预设',
    tabPool: '插件池管理',
    statGlobal: '全局已启',
    statPool: '共享池',
    statLoad: '当前负载',
    skills: '技能',
    rules: '规则',
    agents: '子代理',
    mcp: 'MCP',
    hooks: 'Hook',
    projectsTitle: 'Antigravity 项目',
    addProject: '+ 添加目录',
    addProjectPathPlaceholder: '输入项目文件夹绝对路径（如 C:\\Users\\...）',
    addProjectNamePlaceholder: '显示名称（可选）',
    confirmAdd: '添加',
    cancel: '取消',
    noProjects: '未发现 Antigravity 项目，可点击上方按钮手动添加项目目录。',
    srcAgy: 'Antigravity',
    srcCustom: '自定义',
    pathMissing: '目录不存在',
    inspectJson: '查看 plugins.json',
    removeCustom: '移除',
    presetBindTitle: '项目绑定预设（零迁移一键切换）',
    presetBindSub: '无需挪动现有插件，直接为该项目绑定一套常用情景预设。',
    presetNone: '不绑定预设',
    applyPresetNow: '应用该预设',
    poolSectionTitle: '项目级隔离插件（写入 .agents/plugins.json）',
    poolSectionSub: '勾选后仅当前项目加载，互不干扰、不重复复制文件。',
    poolEmptyTitle: '共享插件池目前为空',
    poolEmptyDesc:
      'Antigravity 的 .agents/plugins.json 无法屏蔽放在全局目录里的插件。把「科研 / 前端 / 评审」等按场景使用的插件移入共享插件池后，即可在这里为每个项目单独勾选开关。',
    goToPool: '前往「插件池管理」移入插件',
    allPoolLoadedWarn: '当前 plugins.json 引用了插件池但未设置 include_only（默认全量加载），勾选任意项将自动切换为精确白名单。',
    globalActiveTitle: '当前全局生效插件（所有项目共享）',
    globalActiveSub: '来自 ~/.gemini/config/plugins/，开关通过官方 agy CLI 即时写入。',
    localPluginsLabel: '项目内置 .agents/plugins/：',
    presetsTitle: '情景预设（一键切换全局插件）',
    saveCurrentPreset: '+ 将当前状态存为预设',
    presetNamePlaceholder: '预设名称（如：论文精读）',
    presetDescPlaceholder: '简短说明（可选）',
    save: '保存',
    apply: '应用',
    matched: '当前匹配',
    delete: '删除',
    globalListTitle: '全部全局插件',
    searchPlaceholder: '按名称、目录或功能搜索插件…',
    filterAll: '全部',
    filterOn: '已启用',
    filterOff: '已停用',
    coreBadge: '核心底座',
    selfLockHint: '为防止关闭面板自身，请勿在这里停用 plugin-switcher',
    standaloneMcpTitle: '独立 MCP 服务（~/.gemini/config/mcp_config.json，只读）',
    standaloneMcpEmpty: '未检测到独立配置的 MCP 服务。',
    poolBanner:
      '机制说明：高频通用插件（agy-fast、agy-powertools、plugin-switcher）保持在全局目录；场景插件移入共享插件池（~/.gemini/plugin-pool/）后，全局不再默认加载，由各项目在「项目视图」中按需勾选写入 .agents/plugins.json。随时可一键移回全局，不丢失任何文件。',
    colGlobal: '全局目录（所有项目默认加载）',
    colPool: '共享插件池（按项目按需勾选）',
    moveToPool: '移入插件池 →',
    moveToGlobal: '← 移回全局',
    confirmMovePool: '确认移入池？',
    confirmMoveGlobal: '确认移回全局？',
    usedByProjects: '已启用项目：',
    notUsedYet: '尚未在任何项目勾选',
    poolEmptyCol: '插件池里还没有插件。从左侧选择不需要全局常驻的场景插件点「移入插件池 →」即可开始项目级隔离。',
    modalClose: '关闭',
    modalNoFile: '该项目尚未生成 .agents/plugins.json（当前使用默认全局插件）。',
    footerTip: '提示：全局开关与插件池变更后，新开会话即按最新插件集合加载，无需修改任何客户端程序文件。',
    agyWarn: '警告：未能调用 agy CLI（当前为只读磁盘回退模式），全局开关可能不可用：',
    toastAppliedPreset: (n, c) => `已应用预设「${n}」（变更 ${c} 个插件，新开会话生效）`,
    toastToggled: (d, on) => `${on ? '已启用' : '已停用'} ${d}（新开会话生效）`,
    toastSavedPool: (p, n) => `已更新 ${p} 的 .agents/plugins.json（勾选 ${n} 个池插件）`,
    toastMoved: (d, t) => `已将 ${d} ${t === 'pool' ? '移入共享插件池' : '移回全局目录'}（新开会话生效）`,
    toastSavedPreset: (n) => `已保存自定义预设「${n}」`,
    toastDeletedPreset: '已删除自定义预设',
    toastAddedProject: '已添加项目目录',
    toastRemovedProject: '已移除自定义项目',
    toastBoundPreset: '已更新项目预设绑定',
    pluginsCount: (n) => `${n} 个插件`,
  },
  en: {
    title: 'Plugin Switcher',
    subtitle: 'Per-Project Plugin Isolation & Presets',
    refresh: 'Refresh',
    loading: 'Loading Antigravity plugins & projects…',
    tabProjects: 'Projects',
    tabGlobal: 'Global & Presets',
    tabPool: 'Plugin Pool',
    statGlobal: 'Global ON',
    statPool: 'In Pool',
    statLoad: 'Active Load',
    skills: 'skills',
    rules: 'rules',
    agents: 'agents',
    mcp: 'MCP',
    hooks: 'hooks',
    projectsTitle: 'Antigravity Projects',
    addProject: '+ Add Folder',
    addProjectPathPlaceholder: 'Absolute folder path (e.g. C:\\Users\\...)',
    addProjectNamePlaceholder: 'Display name (optional)',
    confirmAdd: 'Add',
    cancel: 'Cancel',
    noProjects: 'No Antigravity projects discovered yet. Add a folder path above.',
    srcAgy: 'Antigravity',
    srcCustom: 'Custom',
    pathMissing: 'Missing path',
    inspectJson: 'View plugins.json',
    removeCustom: 'Remove',
    presetBindTitle: 'Project Bound Preset (Zero-Migration Switch)',
    presetBindSub: 'Bind a global preset to this project and apply it in one click without moving any plugin files.',
    presetNone: 'No bound preset',
    applyPresetNow: 'Apply Preset',
    poolSectionTitle: 'Project-Scoped Pool Plugins (.agents/plugins.json)',
    poolSectionSub: 'Enabled only when working in this project — zero duplication.',
    poolEmptyTitle: 'Shared Plugin Pool is empty',
    poolEmptyDesc:
      'Antigravity .agents/plugins.json cannot exclude plugins kept in global ~/.gemini/config/plugins/. Move scene-specific plugins into the Shared Plugin Pool so each project can toggle them independently.',
    goToPool: 'Open Plugin Pool Manager',
    allPoolLoadedWarn: 'plugins.json includes the pool without include_only (loads all). Toggling any item switches to explicit include_only.',
    globalActiveTitle: 'Active Global Plugins (Inherited by All Projects)',
    globalActiveSub: 'Loaded from ~/.gemini/config/plugins/ via official agy plugin CLI.',
    localPluginsLabel: 'Project-local .agents/plugins/: ',
    presetsTitle: 'Global Presets (1-Click Mode Switch)',
    saveCurrentPreset: '+ Save Current as Preset',
    presetNamePlaceholder: 'Preset name (e.g. Paper Reading)',
    presetDescPlaceholder: 'Short note (optional)',
    save: 'Save',
    apply: 'Apply',
    matched: 'Active',
    delete: 'Delete',
    globalListTitle: 'All Global Plugins',
    searchPlaceholder: 'Search plugins by name, folder, or description…',
    filterAll: 'All',
    filterOn: 'Enabled',
    filterOff: 'Disabled',
    coreBadge: 'Core',
    selfLockHint: 'Locked on so you cannot disable Plugin Switcher from inside itself',
    standaloneMcpTitle: 'Standalone MCP Servers (~/.gemini/config/mcp_config.json, read-only)',
    standaloneMcpEmpty: 'No standalone MCP servers found.',
    poolBanner:
      'How it works: Keep core base plugins (agy-fast, agy-powertools, plugin-switcher) global. Move optional domain plugins to the Shared Pool (~/.gemini/plugin-pool/) so they are no longer loaded globally and can be toggled per project via .agents/plugins.json. Reversible in 1 click.',
    colGlobal: 'Global Plugins (Always Inherited)',
    colPool: 'Shared Plugin Pool (Per-Project Opt-In)',
    moveToPool: 'Move to Pool →',
    moveToGlobal: '← Move to Global',
    confirmMovePool: 'Confirm → Pool',
    confirmMoveGlobal: 'Confirm → Global',
    usedByProjects: 'Enabled in: ',
    notUsedYet: 'Not enabled in any project yet',
    poolEmptyCol: 'No plugins in the pool yet. Click "Move to Pool →" on any optional plugin on the left to enable per-project toggling.',
    modalClose: 'Close',
    modalNoFile: 'This project does not have .agents/plugins.json yet (inherits global plugins only).',
    footerTip: 'Tip: Changes apply cleanly in new sessions. Zero Antigravity binary files are modified.',
    agyWarn: 'Warning: agy CLI unavailable (disk read-only fallback): ',
    toastAppliedPreset: (n, c) => `Applied "${n}" (${c} changed — active in new sessions)`,
    toastToggled: (d, on) => `${on ? 'Enabled' : 'Disabled'} ${d} (active in new sessions)`,
    toastSavedPool: (p, n) => `Saved ${p}/.agents/plugins.json (${n} pool plugins)`,
    toastMoved: (d, t) => `Moved ${d} to ${t} (active in new sessions)`,
    toastSavedPreset: (n) => `Saved preset "${n}"`,
    toastDeletedPreset: 'Deleted custom preset',
    toastAddedProject: 'Added custom project folder',
    toastRemovedProject: 'Removed custom project',
    toastBoundPreset: 'Updated project preset binding',
    pluginsCount: (n) => `${n} plugins`,
  },
  ja: {
    title: 'Plugin Switcher',
    subtitle: 'プロジェクト別プラグイン分離 & プリセット',
    refresh: '更新',
    loading: 'Antigravity のプラグインとプロジェクトを読み込み中…',
    tabProjects: 'プロジェクト',
    tabGlobal: 'グローバルとプリセット',
    tabPool: 'プラグインプール',
    statGlobal: 'グローバル有効',
    statPool: 'プール内',
    statLoad: '有効な負荷',
    skills: 'スキル',
    rules: 'ルール',
    agents: 'エージェント',
    mcp: 'MCP',
    hooks: 'フック',
    projectsTitle: 'Antigravity プロジェクト',
    addProject: '+ フォルダを追加',
    addProjectPathPlaceholder: 'フォルダの絶対パス（例: C:\\Users\\...）',
    addProjectNamePlaceholder: '表示名（任意）',
    confirmAdd: '追加',
    cancel: 'キャンセル',
    noProjects: 'Antigravity プロジェクトが見つかりません。上のボタンからフォルダを追加してください。',
    srcAgy: 'Antigravity',
    srcCustom: 'カスタム',
    pathMissing: 'パスが存在しません',
    inspectJson: 'plugins.json を表示',
    removeCustom: '削除',
    presetBindTitle: 'プロジェクト連携プリセット（ファイル移動不要）',
    presetBindSub: 'プラグインファイルを移動せず、よく使う構成プリセットをワンクリックで適用できます。',
    presetNone: '連携なし',
    applyPresetNow: 'プリセット適用',
    poolSectionTitle: 'プロジェクト専用プラグイン（.agents/plugins.json）',
    poolSectionSub: 'チェックしたプラグインのみこのプロジェクトで読み込まれます（重複コピーなし）。',
    poolEmptyTitle: '共有プラグインプールは空です',
    poolEmptyDesc:
      'Antigravity の .agents/plugins.json はグローバルディレクトリ内のプラグインを除外できません。用途別プラグインを共有プールへ移動すると、プロジェクトごとに個別のオン/オフが可能になります。',
    goToPool: '「プラグインプール」を開く',
    allPoolLoadedWarn: 'plugins.json に include_only なしでプールが指定されています（全読み込み）。いずれかを切り替えるとホワイトリスト形式になります。',
    globalActiveTitle: '有効なグローバルプラグイン（全プロジェクト共通）',
    globalActiveSub: '~/.gemini/config/plugins/ から読み込まれ、公式 agy CLI で即時反映されます。',
    localPluginsLabel: 'プロジェクト内 .agents/plugins/: ',
    presetsTitle: 'グローバルプリセット（ワンクリック切替）',
    saveCurrentPreset: '+ 現在の状態をプリセット保存',
    presetNamePlaceholder: 'プリセット名（例: 論文読解）',
    presetDescPlaceholder: '簡単な説明（任意）',
    save: '保存',
    apply: '適用',
    matched: '適用中',
    delete: '削除',
    globalListTitle: 'すべてのグローバルプラグイン',
    searchPlaceholder: '名前・フォルダ名・説明で検索…',
    filterAll: 'すべて',
    filterOn: '有効',
    filterOff: '無効',
    coreBadge: 'コア基盤',
    selfLockHint: 'パネル自身を閉じるのを防ぐため、ここでは plugin-switcher を無効化できません',
    standaloneMcpTitle: '独立 MCP サーバー（~/.gemini/config/mcp_config.json・読み取り専用）',
    standaloneMcpEmpty: '独立設定された MCP サーバーはありません。',
    poolBanner:
      '仕組み：基本プラグイン（agy-fast、agy-powertools、plugin-switcher）はグローバルに残し、用途別プラグインを共有プール（~/.gemini/plugin-pool/）へ移すと、各プロジェクトの .agents/plugins.json で必要なものだけ有効化できます。ワンクリックで元に戻せます。',
    colGlobal: 'グローバル（全プロジェクトで常に読み込み）',
    colPool: '共有プラグインプール（プロジェクト別選択）',
    moveToPool: 'プールへ移動 →',
    moveToGlobal: '← グローバルへ戻す',
    confirmMovePool: 'プールへ移動しますか？',
    confirmMoveGlobal: 'グローバルへ戻しますか？',
    usedByProjects: '有効なプロジェクト: ',
    notUsedYet: 'まだどのプロジェクトでも有効化されていません',
    poolEmptyCol: 'プールにプラグインがありません。左側の任意プラグインで「プールへ移動 →」をクリックするとプロジェクト別管理を始められます。',
    modalClose: '閉じる',
    modalNoFile: 'このプロジェクトにはまだ .agents/plugins.json がありません（グローバルのみ使用中）。',
    footerTip: 'ヒント：変更は次の新しいセッションから反映されます。クライアント本体ファイルは一切変更しません。',
    agyWarn: '警告：agy CLI を呼び出せません（ディスク読み取り専用モード）：',
    toastAppliedPreset: (n, c) => `プリセット「${n}」を適用しました（${c} 件変更・新規セッションで有効）`,
    toastToggled: (d, on) => `${d} を${on ? '有効化' : '無効化'}しました（新規セッションで有効）`,
    toastSavedPool: (p, n) => `${p} の .agents/plugins.json を更新しました（${n} 件）`,
    toastMoved: (d, t) => `${d} を${t === 'pool' ? '共有プールへ移動' : 'グローバルへ戻'}しました（新規セッションで有効）`,
    toastSavedPreset: (n) => `カスタムプリセット「${n}」を保存しました`,
    toastDeletedPreset: 'カスタムプリセットを削除しました',
    toastAddedProject: 'プロジェクトフォルダを追加しました',
    toastRemovedProject: 'カスタムプロジェクトを削除しました',
    toastBoundPreset: 'プロジェクトのプリセット連携を更新しました',
    pluginsCount: (n) => `${n} 個のプラグイン`,
  },
  es: {
    title: 'Plugin Switcher',
    subtitle: 'Aislamiento por Proyecto y Preajustes',
    refresh: 'Actualizar',
    loading: 'Cargando plugins y proyectos de Antigravity…',
    tabProjects: 'Proyectos',
    tabGlobal: 'Global y Preajustes',
    tabPool: 'Grupo de Plugins',
    statGlobal: 'Globales ON',
    statPool: 'En Grupo',
    statLoad: 'Carga Activa',
    skills: 'skills',
    rules: 'reglas',
    agents: 'agentes',
    mcp: 'MCP',
    hooks: 'hooks',
    projectsTitle: 'Proyectos de Antigravity',
    addProject: '+ Añadir Carpeta',
    addProjectPathPlaceholder: 'Ruta absoluta de carpeta (ej. C:\\Users\\...)',
    addProjectNamePlaceholder: 'Nombre visible (opcional)',
    confirmAdd: 'Añadir',
    cancel: 'Cancelar',
    noProjects: 'No se encontraron proyectos de Antigravity. Añade una carpeta arriba.',
    srcAgy: 'Antigravity',
    srcCustom: 'Personalizado',
    pathMissing: 'Ruta no encontrada',
    inspectJson: 'Ver plugins.json',
    removeCustom: 'Quitar',
    presetBindTitle: 'Preajuste Vinculado al Proyecto (Sin Mover Archivos)',
    presetBindSub: 'Asocia un preajuste global a este proyecto y aplícalo en un clic sin mover plugins.',
    presetNone: 'Sin preajuste vinculado',
    applyPresetNow: 'Aplicar Preajuste',
    poolSectionTitle: 'Plugins Aislados del Proyecto (.agents/plugins.json)',
    poolSectionSub: 'Solo se cargan en este proyecto, sin duplicar archivos.',
    poolEmptyTitle: 'El Grupo Compartido está vacío',
    poolEmptyDesc:
      'El archivo .agents/plugins.json de Antigravity no puede excluir plugins globales (~/.gemini/config/plugins/). Mueve los plugins opcionales al Grupo Compartido para activarlos por proyecto.',
    goToPool: 'Ir a Grupo de Plugins',
    allPoolLoadedWarn: 'plugins.json incluye el grupo sin include_only (carga todo). Al cambiar cualquiera pasará a lista blanca explícita.',
    globalActiveTitle: 'Plugins Globales Activos (Heredados por Todos)',
    globalActiveSub: 'Cargados desde ~/.gemini/config/plugins/ mediante agy CLI oficial.',
    localPluginsLabel: 'Local del proyecto .agents/plugins/: ',
    presetsTitle: 'Preajustes Globales (Cambio en 1 Clic)',
    saveCurrentPreset: '+ Guardar Estado Actual',
    presetNamePlaceholder: 'Nombre del preajuste (ej. Lectura)',
    presetDescPlaceholder: 'Descripción breve (opcional)',
    save: 'Guardar',
    apply: 'Aplicar',
    matched: 'Activo',
    delete: 'Eliminar',
    globalListTitle: 'Todos los Plugins Globales',
    searchPlaceholder: 'Buscar por nombre, carpeta o descripción…',
    filterAll: 'Todos',
    filterOn: 'Activos',
    filterOff: 'Inactivos',
    coreBadge: 'Base',
    selfLockHint: 'Bloqueado para no desactivar Plugin Switcher desde dentro',
    standaloneMcpTitle: 'Servidores MCP Independientes (~/.gemini/config/mcp_config.json, solo lectura)',
    standaloneMcpEmpty: 'No hay servidores MCP independientes.',
    poolBanner:
      'Cómo funciona: Mantén los plugins base (agy-fast, agy-powertools, plugin-switcher) en Global. Mueve los opcionales al Grupo Compartido (~/.gemini/plugin-pool/) para activarlos solo en los proyectos que elijas mediante .agents/plugins.json.',
    colGlobal: 'Globales (Siempre Heredados)',
    colPool: 'Grupo Compartido (Por Proyecto)',
    moveToPool: 'Mover al Grupo →',
    moveToGlobal: '← Mover a Global',
    confirmMovePool: '¿Confirmar → Grupo?',
    confirmMoveGlobal: '¿Confirmar → Global?',
    usedByProjects: 'Activo en: ',
    notUsedYet: 'Aún no activado en ningún proyecto',
    poolEmptyCol: 'Aún no hay plugins en el grupo. Haz clic en "Mover al Grupo →" en la izquierda para aislar por proyecto.',
    modalClose: 'Cerrar',
    modalNoFile: 'Este proyecto aún no tiene .agents/plugins.json (solo hereda globales).',
    footerTip: 'Consejo: Los cambios se aplican limpiamente en nuevas sesiones sin modificar binarios.',
    agyWarn: 'Aviso: agy CLI no disponible (modo solo lectura): ',
    toastAppliedPreset: (n, c) => `Preajuste "${n}" aplicado (${c} cambios en nuevas sesiones)`,
    toastToggled: (d, on) => `${d} ${on ? 'activado' : 'desactivado'} (activo en nuevas sesiones)`,
    toastSavedPool: (p, n) => `Guardado ${p}/.agents/plugins.json (${n} plugins)`,
    toastMoved: (d, t) => `${d} movido a ${t === 'pool' ? 'grupo' : 'global'} (en nuevas sesiones)`,
    toastSavedPreset: (n) => `Preajuste "${n}" guardado`,
    toastDeletedPreset: 'Preajuste eliminado',
    toastAddedProject: 'Carpeta de proyecto añadida',
    toastRemovedProject: 'Proyecto personalizado quitado',
    toastBoundPreset: 'Preajuste del proyecto actualizado',
    pluginsCount: (n) => `${n} plugins`,
  },
  fr: {
    title: 'Plugin Switcher',
    subtitle: 'Isolation par Projet & Préréglages',
    refresh: 'Actualiser',
    loading: 'Chargement des plugins et projets Antigravity…',
    tabProjects: 'Projets',
    tabGlobal: 'Global & Préréglages',
    tabPool: 'Pool de Plugins',
    statGlobal: 'Globaux ON',
    statPool: 'Dans le Pool',
    statLoad: 'Charge Active',
    skills: 'compétences',
    rules: 'règles',
    agents: 'agents',
    mcp: 'MCP',
    hooks: 'hooks',
    projectsTitle: 'Projets Antigravity',
    addProject: '+ Ajouter un Dossier',
    addProjectPathPlaceholder: 'Chemin absolu du dossier (ex. C:\\Users\\...)',
    addProjectNamePlaceholder: 'Nom affiché (optionnel)',
    confirmAdd: 'Ajouter',
    cancel: 'Annuler',
    noProjects: 'Aucun projet Antigravity détecté. Ajoutez un dossier ci-dessus.',
    srcAgy: 'Antigravity',
    srcCustom: 'Personnalisé',
    pathMissing: 'Dossier introuvable',
    inspectJson: 'Voir plugins.json',
    removeCustom: 'Retirer',
    presetBindTitle: 'Préréglage Lié au Projet (Sans Déplacement)',
    presetBindSub: 'Associez un préréglage global à ce projet et appliquez-le en un clic sans déplacer de fichiers.',
    presetNone: 'Aucun préréglage lié',
    applyPresetNow: 'Appliquer',
    poolSectionTitle: 'Plugins Isolés du Projet (.agents/plugins.json)',
    poolSectionSub: 'Chargés uniquement dans ce projet — aucune duplication.',
    poolEmptyTitle: 'Le Pool Partagé est vide',
    poolEmptyDesc:
      'Le fichier .agents/plugins.json d’Antigravity ne peut pas exclure les plugins globaux (~/.gemini/config/plugins/). Déplacez vos plugins optionnels vers le Pool Partagé pour les activer par projet.',
    goToPool: 'Ouvrir le Pool de Plugins',
    allPoolLoadedWarn: 'plugins.json inclut le pool sans include_only (tout est chargé). Basculer un élément créera une liste blanche explicite.',
    globalActiveTitle: 'Plugins Globaux Actifs (Hérités Partout)',
    globalActiveSub: 'Chargés depuis ~/.gemini/config/plugins/ via la CLI officielle agy.',
    localPluginsLabel: 'Locaux du projet .agents/plugins/ : ',
    presetsTitle: 'Préréglages Globaux (Changement en 1 Clic)',
    saveCurrentPreset: '+ Enregistrer l’État Actuel',
    presetNamePlaceholder: 'Nom du préréglage (ex. Lecture)',
    presetDescPlaceholder: 'Courte note (optionnel)',
    save: 'Enregistrer',
    apply: 'Appliquer',
    matched: 'Actif',
    delete: 'Supprimer',
    globalListTitle: 'Tous les Plugins Globaux',
    searchPlaceholder: 'Rechercher par nom, dossier ou description…',
    filterAll: 'Tous',
    filterOn: 'Activés',
    filterOff: 'Désactivés',
    coreBadge: 'Cœur',
    selfLockHint: 'Verrouillé pour éviter de désactiver Plugin Switcher depuis lui-même',
    standaloneMcpTitle: 'Serveurs MCP Autonomes (~/.gemini/config/mcp_config.json, lecture seule)',
    standaloneMcpEmpty: 'Aucun serveur MCP autonome détecté.',
    poolBanner:
      'Fonctionnement : Gardez les plugins de base (agy-fast, agy-powertools, plugin-switcher) en Global. Déplacez les plugins optionnels vers le Pool Partagé (~/.gemini/plugin-pool/) pour les activer par projet via .agents/plugins.json.',
    colGlobal: 'Globaux (Toujours Hérités)',
    colPool: 'Pool Partagé (Par Projet)',
    moveToPool: 'Vers le Pool →',
    moveToGlobal: '← Vers Global',
    confirmMovePool: 'Confirmer → Pool',
    confirmMoveGlobal: 'Confirmer → Global',
    usedByProjects: 'Activé dans : ',
    notUsedYet: 'Activé dans aucun projet pour l’instant',
    poolEmptyCol: 'Aucun plugin dans le pool. Cliquez sur « Vers le Pool → » à gauche pour activer l’isolation par projet.',
    modalClose: 'Fermer',
    modalNoFile: 'Ce projet n’a pas encore de fichier .agents/plugins.json (hérite uniquement du global).',
    footerTip: 'Astuce : Les changements prennent effet dans les nouvelles sessions, sans modifier l’application.',
    agyWarn: 'Alerte : agy CLI indisponible (mode lecture seule) : ',
    toastAppliedPreset: (n, c) => `Préréglage « ${n} » appliqué (${c} modifiés — nouvelles sessions)`,
    toastToggled: (d, on) => `${d} ${on ? 'activé' : 'désactivé'} (nouvelles sessions)`,
    toastSavedPool: (p, n) => `${p}/.agents/plugins.json mis à jour (${n} plugins)`,
    toastMoved: (d, t) => `${d} déplacé vers ${t === 'pool' ? 'le pool' : 'global'} (nouvelles sessions)`,
    toastSavedPreset: (n) => `Préréglage « ${n} » enregistré`,
    toastDeletedPreset: 'Préréglage supprimé',
    toastAddedProject: 'Dossier de projet ajouté',
    toastRemovedProject: 'Projet personnalisé retiré',
    toastBoundPreset: 'Association du préréglage mise à jour',
    pluginsCount: (n) => `${n} plugins`,
  },
};

const ui = {
  state: null,
  tab: 'projects',
  selectedProjectPath: null,
  busyKey: null,
  search: '',
  globalFilter: 'all',
  showAddProject: false,
  newProjPath: '',
  newProjName: '',
  showSavePreset: false,
  newPresetName: '',
  newPresetDesc: '',
  pendingMoveConfirm: null,
  modal: null,
  toasts: [],
};

const app = new App({ name: 'Plugin Switcher', version: '1.0.0' }, {});

function t() {
  return TEXT[ui.state?.lang] || TEXT.zh;
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  let deferredValue;
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'value' && (tag === 'input' || tag === 'select' || tag === 'textarea')) {
      deferredValue = v;
    } else if (k === 'disabled' && v === true) {
      node.disabled = true;
    } else if (k === 'selected' && v === true) {
      node.selected = true;
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const ch of children.flat(Infinity)) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
  }
  if (deferredValue !== undefined) {
    node.value = deferredValue;
  }
  return node;
}

function pushToast(message, isError = false) {
  const id = Date.now() + Math.random();
  ui.toasts.push({ id, message, isError });
  renderToasts();
  setTimeout(() => {
    ui.toasts = ui.toasts.filter((x) => x.id !== id);
    renderToasts();
  }, isError ? 5200 : 3200);
}

function renderToasts() {
  let stack = document.getElementById('toast-stack');
  if (!stack) {
    stack = el('div', { id: 'toast-stack', class: 'toast-stack' });
    document.body.appendChild(stack);
  }
  stack.replaceChildren(
    ...ui.toasts.map((item) => el('div', { class: `toast${item.isError ? ' error' : ''}`, text: item.message })),
  );
}

function applyTheme(ctx) {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute('data-theme', ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function applyIncomingPayload(payload) {
  if (!payload || typeof payload !== 'object') return;
  if (payload.state) {
    ui.state = payload.state;
  }
  if (payload.initialTab && ['projects', 'global', 'pool'].includes(payload.initialTab)) {
    ui.tab = payload.initialTab;
  }
  if (payload.focusProjectPath) {
    ui.selectedProjectPath = payload.focusProjectPath;
  }
  ensureSelectedProject();
  render();
}

function ensureSelectedProject() {
  const projects = ui.state?.projects || [];
  if (!projects.length) {
    ui.selectedProjectPath = null;
    return;
  }
  const found = projects.some((p) => p.path.toLowerCase() === String(ui.selectedProjectPath || '').toLowerCase());
  if (!found) {
    ui.selectedProjectPath = projects[0].path;
  }
}

async function callTool(name, args = {}, busyKey = name) {
  ui.busyKey = busyKey;
  render();
  try {
    const res = await app.callServerTool({ name, arguments: args });
    const sc = res?.structuredContent;
    if (res?.isError || sc?.ok === false) {
      const errMsg = sc?.error || res?.content?.[0]?.text || 'Operation failed';
      pushToast(errMsg, true);
      return null;
    }
    if (sc?.state) {
      ui.state = sc.state;
      ensureSelectedProject();
    }
    return sc;
  } catch (err) {
    pushToast(err instanceof Error ? err.message : String(err), true);
    return null;
  } finally {
    ui.busyKey = null;
    render();
  }
}

function renderComponentChips(plugin) {
  const L = t();
  const chips = [];
  if (plugin.skills?.length) chips.push(el('span', { class: 'chip', text: `${plugin.skills.length} ${L.skills}` }));
  if (plugin.rules?.length) chips.push(el('span', { class: 'chip', text: `${plugin.rules.length} ${L.rules}` }));
  if (plugin.agents?.length) chips.push(el('span', { class: 'chip', text: `${plugin.agents.length} ${L.agents}` }));
  if (plugin.mcpServers?.length) chips.push(el('span', { class: 'chip info', text: `${plugin.mcpServers.length} ${L.mcp}` }));
  if (plugin.hooks?.length) chips.push(el('span', { class: 'chip warning', text: `${plugin.hooks.length} ${L.hooks}` }));
  return chips;
}

function renderSwitch(isOn, disabled, onClick, title) {
  return el(
    'button',
    {
      class: `switch${isOn ? ' on' : ''}`,
      type: 'button',
      role: 'switch',
      'aria-checked': String(Boolean(isOn)),
      disabled,
      title: title || '',
      onClick,
    },
    el('span', { class: 'switch-knob' }),
  );
}

function isPresetMatched(preset, globalPlugins) {
  const enabledNow = new Set(globalPlugins.filter((p) => p.enabled).map((p) => p.dir));
  const target = new Set(preset.enabledDirs);
  if (ui.state?.selfPluginDir && globalPlugins.some((p) => p.dir === ui.state.selfPluginDir)) {
    target.add(ui.state.selfPluginDir);
  }
  if (enabledNow.size !== target.size) return false;
  for (const d of target) {
    if (!enabledNow.has(d)) return false;
  }
  return true;
}

function presetDisplayName(preset) {
  const lang = ui.state?.lang || 'zh';
  return preset.labels?.[lang]?.[0] || preset.labels?.zh?.[0] || preset.name;
}

function presetDisplayDesc(preset) {
  const lang = ui.state?.lang || 'zh';
  return preset.labels?.[lang]?.[1] || preset.labels?.zh?.[1] || preset.description;
}

function renderHeader() {
  const L = t();
  const s = ui.state.stats;

  return el(
    'header',
    { class: 'topbar' },
    el(
      'div',
      { class: 'brand' },
      el('div', { class: 'brand-icon', text: 'PS' }),
      el(
        'div',
        {},
        el('h1', { text: L.title }),
        el('div', { class: 'brand-sub', text: L.subtitle }),
      ),
    ),
    el(
      'div',
      { class: 'topbar-right' },
      el(
        'div',
        { class: 'stats-row' },
        el('span', { class: 'stat-pill accent' }, `${L.statGlobal} `, el('strong', { text: `${s.enabledGlobal}/${s.totalGlobal}` })),
        el('span', { class: 'stat-pill' }, `${L.statPool} `, el('strong', { text: String(s.totalPool) })),
        el(
          'span',
          { class: 'stat-pill' },
          `${L.statLoad}: `,
          el('strong', { text: `${s.activeSkills} ${L.skills} · ${s.activeRules} ${L.rules} · ${s.activeMcpServers} ${L.mcp}` }),
        ),
      ),
      el(
        'select',
        {
          class: 'lang-select',
          value: ui.state.lang || 'zh',
          disabled: Boolean(ui.busyKey),
          'aria-label': 'Language',
          onChange: (e) => callTool('app_set_ui_prefs', { lang: e.target.value }, 'lang'),
        },
        ...LANG_OPTIONS.map(([code, label]) => el('option', { value: code, text: label })),
      ),
      el('button', {
        class: 'sm',
        disabled: Boolean(ui.busyKey),
        text: L.refresh,
        onClick: () => callTool('app_get_state', {}, 'refresh'),
      }),
    ),
  );
}

function renderTabs() {
  const L = t();
  const s = ui.state.stats;
  const items = [
    { id: 'projects', label: L.tabProjects, count: ui.state.projects.length },
    { id: 'global', label: L.tabGlobal, count: `${s.enabledGlobal}/${s.totalGlobal}` },
    { id: 'pool', label: L.tabPool, count: s.totalPool },
  ];

  return el(
    'nav',
    { class: 'tabs', role: 'tablist' },
    ...items.map((item) =>
      el(
        'button',
        {
          class: `tab-btn${ui.tab === item.id ? ' active' : ''}`,
          role: 'tab',
          'aria-selected': String(ui.tab === item.id),
          onClick: () => {
            ui.tab = item.id;
            ui.pendingMoveConfirm = null;
            render();
          },
        },
        item.label,
        el('span', { class: 'tab-count', text: String(item.count) }),
      ),
    ),
  );
}

function renderProjectsTab() {
  const L = t();
  const projects = ui.state.projects;
  const selected = projects.find((p) => p.path.toLowerCase() === String(ui.selectedProjectPath || '').toLowerCase());

  const leftSidebar = el(
    'section',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h2', { class: 'card-title', text: L.projectsTitle }),
      el('button', {
        class: 'sm',
        text: L.addProject,
        onClick: () => {
          ui.showAddProject = !ui.showAddProject;
          render();
        },
      }),
    ),
    ui.showAddProject
      ? el(
          'div',
          { class: 'inline-form' },
          el('input', {
            type: 'text',
            placeholder: L.addProjectPathPlaceholder,
            value: ui.newProjPath,
            onInput: (e) => {
              ui.newProjPath = e.target.value;
            },
          }),
          el('input', {
            type: 'text',
            placeholder: L.addProjectNamePlaceholder,
            value: ui.newProjName,
            onInput: (e) => {
              ui.newProjName = e.target.value;
            },
          }),
          el('button', {
            class: 'primary sm',
            disabled: Boolean(ui.busyKey),
            text: L.confirmAdd,
            onClick: async () => {
              const res = await callTool(
                'app_add_custom_project',
                { projectPath: ui.newProjPath, name: ui.newProjName || undefined },
                'add-proj',
              );
              if (res) {
                ui.selectedProjectPath = res.addedPath;
                ui.showAddProject = false;
                ui.newProjPath = '';
                ui.newProjName = '';
                pushToast(L.toastAddedProject);
                render();
              }
            },
          }),
          el('button', {
            class: 'sm ghost',
            text: L.cancel,
            onClick: () => {
              ui.showAddProject = false;
              render();
            },
          }),
        )
      : null,
    projects.length === 0
      ? el('div', { class: 'empty-state', text: L.noProjects })
      : el(
          'div',
          { class: 'project-list' },
          ...projects.map((proj) => {
            const isSel = selected && proj.path.toLowerCase() === selected.path.toLowerCase();
            const boundPreset = ui.state.presets.find((pr) => pr.id === proj.assignedPresetId);
            return el(
              'button',
              {
                class: `project-item${isSel ? ' selected' : ''}`,
                onClick: () => {
                  ui.selectedProjectPath = proj.path;
                  render();
                },
              },
              el(
                'div',
                { class: 'project-item-top' },
                el('span', { class: 'project-name', text: proj.name }),
                el('span', {
                  class: `chip${proj.source === 'antigravity' ? ' info' : ''}`,
                  text: proj.source === 'antigravity' ? L.srcAgy : L.srcCustom,
                }),
              ),
              el('div', { class: 'project-path', text: proj.path }),
              el(
                'div',
                { class: 'project-badges' },
                !proj.exists ? el('span', { class: 'chip danger', text: L.pathMissing }) : null,
                proj.poolIncluded.length > 0
                  ? el('span', { class: 'chip success', text: `+${proj.poolIncluded.length} pool` })
                  : null,
                boundPreset ? el('span', { class: 'chip warning', text: presetDisplayName(boundPreset) }) : null,
              ),
            );
          }),
        ),
  );

  if (!selected) {
    return el('div', { class: 'projects-layout' }, leftSidebar, el('div', { class: 'card empty-state', text: L.noProjects }));
  }

  const boundPreset = ui.state.presets.find((pr) => pr.id === selected.assignedPresetId);
  const poolSet = new Set(selected.poolIncluded);

  const projectHeaderCard = el(
    'div',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el(
        'div',
        {},
        el(
          'h2',
          { class: 'card-title' },
          selected.name,
          selected.exists ? null : el('span', { class: 'chip danger', text: L.pathMissing }),
        ),
        el('div', { class: 'project-path', text: selected.path }),
      ),
      el(
        'div',
        { class: 'toolbar' },
        el('button', {
          class: 'sm',
          disabled: !selected.exists || Boolean(ui.busyKey),
          text: L.inspectJson,
          onClick: async () => {
            const res = await callTool('app_inspect_project_config', { projectPath: selected.path }, 'inspect');
            if (res) {
              ui.modal = {
                title: res.configPath,
                body: res.exists ? res.content : L.modalNoFile,
              };
              render();
            }
          },
        }),
        selected.source === 'custom'
          ? el('button', {
              class: 'sm danger',
              disabled: Boolean(ui.busyKey),
              text: L.removeCustom,
              onClick: async () => {
                const res = await callTool('app_remove_custom_project', { projectPath: selected.path }, 'rm-proj');
                if (res) pushToast(L.toastRemovedProject);
              },
            })
          : null,
      ),
    ),
    selected.localPlugins.length > 0
      ? el(
          'div',
          { class: 'muted' },
          L.localPluginsLabel,
          ...selected.localPlugins.map((d) => el('span', { class: 'chip', text: d })),
        )
      : null,
  );

  const presetCard = el(
    'div',
    { class: 'card' },
    el('h3', { class: 'card-title', text: L.presetBindTitle }),
    el('div', { class: 'card-sub', text: L.presetBindSub }),
    el(
      'div',
      { class: 'toolbar' },
      el(
        'select',
        {
          value: selected.assignedPresetId || '',
          disabled: Boolean(ui.busyKey),
          onChange: async (e) => {
            const val = e.target.value || null;
            const res = await callTool(
              'app_bind_project_preset',
              { projectPath: selected.path, presetId: val },
              'bind-preset',
            );
            if (res) pushToast(L.toastBoundPreset);
          },
        },
        el('option', { value: '', text: L.presetNone }),
        ...ui.state.presets.map((pr) =>
          el('option', {
            value: pr.id,
            text: `${presetDisplayName(pr)} (${L.pluginsCount(pr.enabledDirs.length)})`,
          }),
        ),
      ),
      el('button', {
        class: 'primary sm',
        disabled: !boundPreset || !ui.state.agyAvailable || Boolean(ui.busyKey),
        text: L.applyPresetNow,
        onClick: async () => {
          if (!boundPreset) return;
          const res = await callTool('app_apply_preset', { presetId: boundPreset.id }, `apply-${boundPreset.id}`);
          if (res) pushToast(L.toastAppliedPreset(presetDisplayName(boundPreset), res.changed.length));
        },
      }),
    ),
  );

  const poolCard = el(
    'div',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h3', { class: 'card-title', text: L.poolSectionTitle }),
      el('span', { class: 'chip info', text: `${selected.poolIncluded.length}/${ui.state.poolPlugins.length}` }),
    ),
    el('div', { class: 'card-sub', text: L.poolSectionSub }),
    selected.poolAllIncluded ? el('div', { class: 'banner warning', text: L.allPoolLoadedWarn }) : null,
    ui.state.poolPlugins.length === 0
      ? el(
          'div',
          { class: 'empty-state' },
          el('strong', { text: L.poolEmptyTitle }),
          el('div', { class: 'card-sub', text: L.poolEmptyDesc }),
          el('button', {
            class: 'primary sm',
            text: L.goToPool,
            onClick: () => {
              ui.tab = 'pool';
              render();
            },
          }),
        )
      : el(
          'div',
          { class: 'plugin-list' },
          ...ui.state.poolPlugins.map((pl) => {
            const isChecked = selected.poolAllIncluded || poolSet.has(pl.dir);
            return el(
              'div',
              { class: `plugin-row${isChecked ? '' : ' off'}` },
              el(
                'div',
                { class: 'plugin-main' },
                el(
                  'div',
                  { class: 'plugin-title-line' },
                  el('span', { class: 'plugin-title', text: pl.displayName }),
                  el('span', { class: 'plugin-dir', text: pl.dir }),
                ),
                pl.description ? el('div', { class: 'plugin-desc', text: pl.description }) : null,
                el('div', { class: 'plugin-meta' }, ...renderComponentChips(pl)),
              ),
              el(
                'div',
                { class: 'plugin-actions' },
                renderSwitch(isChecked, !selected.exists || Boolean(ui.busyKey), async () => {
                  const base = selected.poolAllIncluded
                    ? new Set(ui.state.poolPlugins.map((x) => x.dir))
                    : new Set(selected.poolIncluded);
                  if (isChecked) base.delete(pl.dir);
                  else base.add(pl.dir);
                  const nextList = [...base].sort();
                  const res = await callTool(
                    'app_set_project_pool_plugins',
                    { projectPath: selected.path, includeOnly: nextList },
                    `pool-${pl.dir}`,
                  );
                  if (res) pushToast(L.toastSavedPool(selected.name, nextList.length));
                }),
              ),
            );
          }),
        ),
  );

  const activeGlobals = ui.state.globalPlugins.filter((p) => p.enabled);
  const globalInheritedCard = el(
    'div',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h3', { class: 'card-title', text: L.globalActiveTitle }),
      el('span', { class: 'chip', text: `${activeGlobals.length}/${ui.state.globalPlugins.length}` }),
    ),
    el('div', { class: 'card-sub', text: L.globalActiveSub }),
    el(
      'div',
      { class: 'plugin-list' },
      ...activeGlobals.map((pl) =>
        el(
          'div',
          { class: 'plugin-row' },
          el(
            'div',
            { class: 'plugin-main' },
            el(
              'div',
              { class: 'plugin-title-line' },
              el('span', { class: 'plugin-title', text: pl.displayName }),
              el('span', { class: 'plugin-dir', text: pl.dir }),
              pl.isProtected ? el('span', { class: 'chip info', text: L.coreBadge }) : null,
            ),
            el('div', { class: 'plugin-meta' }, ...renderComponentChips(pl)),
          ),
          el(
            'div',
            { class: 'plugin-actions' },
            !pl.isProtected
              ? el('button', {
                  class: 'sm ghost',
                  disabled: Boolean(ui.busyKey),
                  text: L.moveToPool,
                  onClick: () => {
                    ui.tab = 'pool';
                    ui.pendingMoveConfirm = `to-pool:${pl.dir}`;
                    render();
                  },
                })
              : null,
            renderSwitch(
              pl.enabled,
              pl.isSelf || !ui.state.agyAvailable || Boolean(ui.busyKey),
              async () => {
                const res = await callTool(
                  'app_toggle_global_plugin',
                  { dir: pl.dir, enabled: !pl.enabled },
                  `toggle-${pl.dir}`,
                );
                if (res) pushToast(L.toastToggled(pl.dir, !pl.enabled));
              },
              pl.isSelf ? L.selfLockHint : '',
            ),
          ),
        ),
      ),
    ),
  );

  const rightDetail = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0;' }, projectHeaderCard, presetCard, poolCard, globalInheritedCard);
  return el('div', { class: 'projects-layout' }, leftSidebar, rightDetail);
}

function renderGlobalTab() {
  const L = t();
  const q = ui.search.trim().toLowerCase();
  const filtered = ui.state.globalPlugins.filter((pl) => {
    if (ui.globalFilter === 'on' && !pl.enabled) return false;
    if (ui.globalFilter === 'off' && pl.enabled) return false;
    if (!q) return true;
    return (
      pl.dir.toLowerCase().includes(q) ||
      pl.displayName.toLowerCase().includes(q) ||
      pl.description.toLowerCase().includes(q)
    );
  });

  const presetsCard = el(
    'section',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h2', { class: 'card-title', text: L.presetsTitle }),
      el('button', {
        class: 'sm',
        text: L.saveCurrentPreset,
        onClick: () => {
          ui.showSavePreset = !ui.showSavePreset;
          render();
        },
      }),
    ),
    ui.showSavePreset
      ? el(
          'div',
          { class: 'inline-form' },
          el('input', {
            type: 'text',
            placeholder: L.presetNamePlaceholder,
            value: ui.newPresetName,
            onInput: (e) => {
              ui.newPresetName = e.target.value;
            },
          }),
          el('input', {
            type: 'text',
            placeholder: L.presetDescPlaceholder,
            value: ui.newPresetDesc,
            onInput: (e) => {
              ui.newPresetDesc = e.target.value;
            },
          }),
          el('button', {
            class: 'primary sm',
            disabled: Boolean(ui.busyKey),
            text: L.save,
            onClick: async () => {
              const enabledDirs = ui.state.globalPlugins.filter((p) => p.enabled).map((p) => p.dir);
              const res = await callTool(
                'app_save_preset',
                { name: ui.newPresetName, description: ui.newPresetDesc, enabledDirs },
                'save-preset',
              );
              if (res) {
                ui.showSavePreset = false;
                ui.newPresetName = '';
                ui.newPresetDesc = '';
                pushToast(L.toastSavedPreset(res.preset.name));
                render();
              }
            },
          }),
          el('button', {
            class: 'sm ghost',
            text: L.cancel,
            onClick: () => {
              ui.showSavePreset = false;
              render();
            },
          }),
        )
      : null,
    el(
      'div',
      { class: 'preset-grid' },
      ...ui.state.presets.map((pr) => {
        const matched = isPresetMatched(pr, ui.state.globalPlugins);
        return el(
          'div',
          { class: `preset-card${matched ? ' matched' : ''}` },
          el(
            'div',
            {},
            el(
              'div',
              { class: 'preset-head' },
              el('span', { class: 'preset-name', text: presetDisplayName(pr) }),
              matched ? el('span', { class: 'chip success', text: L.matched }) : null,
            ),
            el('div', { class: 'preset-desc', text: presetDisplayDesc(pr) }),
          ),
          el(
            'div',
            { class: 'preset-foot' },
            el('span', { class: 'muted', text: L.pluginsCount(pr.enabledDirs.length) }),
            el(
              'div',
              { style: 'display:flex;gap:4px;' },
              !pr.builtin
                ? el('button', {
                    class: 'sm danger',
                    disabled: Boolean(ui.busyKey),
                    text: L.delete,
                    onClick: async () => {
                      const res = await callTool('app_delete_preset', { id: pr.id }, `del-${pr.id}`);
                      if (res) pushToast(L.toastDeletedPreset);
                    },
                  })
                : null,
              el('button', {
                class: `sm${matched ? '' : ' primary'}`,
                disabled: matched || !ui.state.agyAvailable || Boolean(ui.busyKey),
                text: L.apply,
                onClick: async () => {
                  const res = await callTool('app_apply_preset', { presetId: pr.id }, `preset-${pr.id}`);
                  if (res) pushToast(L.toastAppliedPreset(presetDisplayName(pr), res.changed.length));
                },
              }),
            ),
          ),
        );
      }),
    ),
  );

  const pluginsCard = el(
    'section',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h2', { class: 'card-title', text: L.globalListTitle }),
      el(
        'div',
        { class: 'toolbar' },
        ...['all', 'on', 'off'].map((f) =>
          el('button', {
            class: `sm${ui.globalFilter === f ? ' primary' : ''}`,
            text: f === 'all' ? L.filterAll : f === 'on' ? L.filterOn : L.filterOff,
            onClick: () => {
              ui.globalFilter = f;
              render();
            },
          }),
        ),
      ),
    ),
    el(
      'div',
      { class: 'toolbar' },
      el('input', {
        type: 'text',
        'data-focus-id': 'global-search',
        placeholder: L.searchPlaceholder,
        value: ui.search,
        onInput: (e) => {
          ui.search = e.target.value;
          render();
        },
      }),
    ),
    el(
      'div',
      { class: 'plugin-list' },
      ...filtered.map((pl) =>
        el(
          'div',
          { class: `plugin-row${pl.enabled ? '' : ' off'}` },
          el(
            'div',
            { class: 'plugin-main' },
            el(
              'div',
              { class: 'plugin-title-line' },
              el('span', { class: 'plugin-title', text: pl.displayName }),
              el('span', { class: 'plugin-dir', text: pl.dir }),
              pl.version ? el('span', { class: 'chip', text: `v${pl.version}` }) : null,
              pl.isProtected ? el('span', { class: 'chip info', text: L.coreBadge }) : null,
            ),
            pl.description ? el('div', { class: 'plugin-desc', text: pl.description }) : null,
            el('div', { class: 'plugin-meta' }, ...renderComponentChips(pl)),
          ),
          el(
            'div',
            { class: 'plugin-actions' },
            renderSwitch(
              pl.enabled,
              pl.isSelf || !ui.state.agyAvailable || Boolean(ui.busyKey),
              async () => {
                const res = await callTool(
                  'app_toggle_global_plugin',
                  { dir: pl.dir, enabled: !pl.enabled },
                  `toggle-${pl.dir}`,
                );
                if (res) pushToast(L.toastToggled(pl.dir, !pl.enabled));
              },
              pl.isSelf ? L.selfLockHint : '',
            ),
          ),
        ),
      ),
    ),
  );

  const mcpCard = el(
    'section',
    { class: 'card' },
    el('h3', { class: 'card-title', text: L.standaloneMcpTitle }),
    ui.state.standaloneMcpServers.length === 0
      ? el('div', { class: 'muted', text: L.standaloneMcpEmpty })
      : el(
          'div',
          { class: 'plugin-meta' },
          ...ui.state.standaloneMcpServers.map((s) =>
            el('span', {
              class: `chip${s.disabled ? ' danger' : ' info'}`,
              text: `${s.name}${s.disabled ? ' (disabled)' : ''}`,
            }),
          ),
        ),
  );

  return el('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, presetsCard, pluginsCard, mcpCard);
}

function renderPoolTab() {
  const L = t();

  const renderMoveBtn = (dir, target) => {
    const confirmKey = `${target === 'pool' ? 'to-pool' : 'to-global'}:${dir}`;
    const isConfirming = ui.pendingMoveConfirm === confirmKey;
    if (isConfirming) {
      return el(
        'div',
        { style: 'display:flex;gap:4px;' },
        el('button', {
          class: 'primary sm',
          disabled: Boolean(ui.busyKey),
          text: target === 'pool' ? L.confirmMovePool : L.confirmMoveGlobal,
          onClick: async () => {
            ui.pendingMoveConfirm = null;
            const res = await callTool('app_move_plugin_scope', { dir, target }, confirmKey);
            if (res) pushToast(L.toastMoved(dir, target));
          },
        }),
        el('button', {
          class: 'sm ghost',
          text: L.cancel,
          onClick: () => {
            ui.pendingMoveConfirm = null;
            render();
          },
        }),
      );
    }
    return el('button', {
      class: 'sm',
      disabled: Boolean(ui.busyKey),
      text: target === 'pool' ? L.moveToPool : L.moveToGlobal,
      onClick: () => {
        ui.pendingMoveConfirm = confirmKey;
        render();
      },
    });
  };

  const globalCol = el(
    'section',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h2', { class: 'card-title', text: L.colGlobal }),
      el('span', { class: 'chip', text: String(ui.state.globalPlugins.length) }),
    ),
    el('div', { class: 'project-path', text: ui.state.globalPluginsDir }),
    el(
      'div',
      { class: 'plugin-list' },
      ...ui.state.globalPlugins.map((pl) =>
        el(
          'div',
          { class: 'plugin-row' },
          el(
            'div',
            { class: 'plugin-main' },
            el(
              'div',
              { class: 'plugin-title-line' },
              el('span', { class: 'plugin-title', text: pl.displayName }),
              el('span', { class: 'plugin-dir', text: pl.dir }),
              pl.isProtected ? el('span', { class: 'chip info', text: L.coreBadge }) : null,
            ),
            el('div', { class: 'plugin-meta' }, ...renderComponentChips(pl)),
          ),
          el(
            'div',
            { class: 'plugin-actions' },
            pl.isProtected ? el('span', { class: 'muted', text: L.coreBadge }) : renderMoveBtn(pl.dir, 'pool'),
          ),
        ),
      ),
    ),
  );

  const poolCol = el(
    'section',
    { class: 'card' },
    el(
      'div',
      { class: 'card-header' },
      el('h2', { class: 'card-title', text: L.colPool }),
      el('span', { class: 'chip info', text: String(ui.state.poolPlugins.length) }),
    ),
    el('div', { class: 'project-path', text: ui.state.poolDir }),
    ui.state.poolPlugins.length === 0
      ? el('div', { class: 'empty-state', text: L.poolEmptyCol })
      : el(
          'div',
          { class: 'plugin-list' },
          ...ui.state.poolPlugins.map((pl) => {
            const usedBy = ui.state.projects
              .filter((p) => p.poolAllIncluded || p.poolIncluded.includes(pl.dir))
              .map((p) => p.name);
            return el(
              'div',
              { class: 'plugin-row' },
              el(
                'div',
                { class: 'plugin-main' },
                el(
                  'div',
                  { class: 'plugin-title-line' },
                  el('span', { class: 'plugin-title', text: pl.displayName }),
                  el('span', { class: 'plugin-dir', text: pl.dir }),
                ),
                el('div', {
                  class: 'muted',
                  text: usedBy.length ? `${L.usedByProjects}${usedBy.join(', ')}` : L.notUsedYet,
                }),
                el('div', { class: 'plugin-meta' }, ...renderComponentChips(pl)),
              ),
              el('div', { class: 'plugin-actions' }, renderMoveBtn(pl.dir, 'global')),
            );
          }),
        ),
  );

  return el(
    'div',
    { style: 'display:flex;flex-direction:column;gap:12px;' },
    el('div', { class: 'banner info', text: L.poolBanner }),
    el('div', { class: 'pool-grid' }, globalCol, poolCol),
  );
}

function renderModal() {
  if (!ui.modal) return null;
  const L = t();
  return el(
    'div',
    {
      class: 'modal-backdrop',
      onClick: (e) => {
        if (e.target === e.currentTarget) {
          ui.modal = null;
          render();
        }
      },
    },
    el(
      'div',
      { class: 'modal' },
      el(
        'div',
        { class: 'card-header' },
        el('div', { class: 'project-path', text: ui.modal.title }),
        el('button', {
          class: 'sm',
          text: L.modalClose,
          onClick: () => {
            ui.modal = null;
            render();
          },
        }),
      ),
      el('pre', { class: 'code-block', text: ui.modal.body }),
    ),
  );
}

function render() {
  const root = document.getElementById('root');
  if (!root) return;
  const L = t();

  const activeEl = document.activeElement;
  const focusId = activeEl?.getAttribute?.('data-focus-id') || null;
  const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
  const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

  if (!ui.state) {
    root.replaceChildren(
      el('div', { class: 'app-shell' }, el('div', { class: 'empty-state', text: L.loading })),
    );
    return;
  }

  const content =
    ui.tab === 'projects'
      ? renderProjectsTab()
      : ui.tab === 'global'
        ? renderGlobalTab()
        : renderPoolTab();

  root.replaceChildren(
    el(
      'div',
      { class: 'app-shell' },
      renderHeader(),
      !ui.state.agyAvailable
        ? el('div', { class: 'banner danger', text: `${L.agyWarn}${ui.state.agyError || ''}` })
        : null,
      renderTabs(),
      content,
      el('div', { class: 'footer-note', text: L.footerTip }),
    ),
    renderModal(),
  );
  renderToasts();

  if (focusId) {
    const restored = root.querySelector(`[data-focus-id="${focusId}"]`);
    if (restored) {
      restored.focus();
      if (selStart !== null && typeof restored.setSelectionRange === 'function') {
        try {
          restored.setSelectionRange(selStart, selEnd ?? selStart);
        } catch {}
      }
    }
  }
}

// Register MCP App handlers BEFORE connect() per spec
let receivedToolResult = false;

app.ontoolinput = ({ arguments: args }) => {
  if (args?.tab && ['projects', 'global', 'pool'].includes(args.tab)) {
    ui.tab = args.tab;
  }
  if (args?.projectPath) {
    ui.selectedProjectPath = args.projectPath;
  }
};

app.ontoolresult = (result) => {
  receivedToolResult = true;
  if (result?.structuredContent) {
    applyIncomingPayload(result.structuredContent);
  }
};

app.ontoolcancelled = () => {
  pushToast('Cancelled', true);
};

app.onhostcontextchanged = (ctx) => {
  applyTheme(ctx);
};

render();

(async () => {
  try {
    await app.connect();
    applyTheme(app.getHostContext());

    // Fallback load if host opened view without pushing toolresult yet
    setTimeout(async () => {
      if (!receivedToolResult && !ui.state) {
        await callTool('app_get_state', {}, 'init');
      }
    }, 350);
  } catch (err) {
    pushToast(err instanceof Error ? err.message : String(err), true);
  }
})();
