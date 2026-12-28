const { app, BrowserWindow, dialog, ipcMain, Menu, net, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const skills = require('./skills.json');
const { randomUUID } = require('node:crypto');

const origin = 'fretly://desktop';
const development = app.commandLine.hasSwitch('dev');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const mediaTypes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' };
const staticMimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.xml': 'application/xml; charset=utf-8',
};
protocol.registerSchemesAsPrivileged([{ scheme: 'fretly', privileges: {
  standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true,
} }]);
app.setName('KiloHour');
app.userAgentFallback = 'KiloHour/0.1.0';
const alternateProfile = app.commandLine.hasSwitch('user-data-dir') ? app.getPath('userData') : null;
app.setPath('userData', path.join(app.getPath('appData'), '1000-hours'));

let window;
let library;
let config;
let configFile;
let store;
let libraryData;

function saveConfig(next) {
  const temporary = configFile + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(next));
  fs.renameSync(temporary, configFile);
  config = next;
}

function contains(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}

function overview() {
  const { sessions, recipes, achievements } = libraryData.data;
  return { library, firstOpenedAt: achievements.firstOpenedAt, photoFolder: config.photos,
    photos: photos(), skillLog: sessions, recipes };
}

function addSkillSession({ skill, task, minutes, note, done }) {
  const module = skills.find(item => item.id === skill);
  const validTask = module?.tasks?.includes(task) || (typeof task === 'string' && task.trim().length > 0 && task.length <= 120);
  if (!module?.tasks || !validTask || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440 ||
      typeof note !== 'string' || note.length > 1000 || typeof done !== 'boolean') {
    throw new Error('请填写有效的练习任务、时长和记录');
  }
  const entries = [...libraryData.data.sessions, { id: randomUUID(), skill, task, minutes, note: note.trim(), done, at: Date.now() }];
  libraryData.update({ sessions: entries });
  return entries;
}

function photos() {
  if (!config.photos || !fs.existsSync(config.photos)) return [];
  return fs.readdirSync(config.photos, { withFileTypes: true })
    .filter(entry => entry.isFile() && mediaTypes[path.extname(entry.name).toLowerCase()])
    .map(({ name }) => {
      const date = fs.statSync(path.join(config.photos, name)).mtimeMs;
      return { name, date, url: './photos/' + encodeURIComponent(name) + '?v=' + date };
    })
    .sort((a, b) => b.date - a.date || a.name.localeCompare(b.name));
}

async function handle(request) {
  const url = new URL(request.url);
  if (url.hostname !== 'desktop') return new Response(null, { status: 404 });
  const route = url.pathname;
  const method = request.method;
  const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
  try {
    if (route === '/api/state' && method === 'GET') return json(store.get());
    if ((route === '/api/state' && method === 'PUT') || (route === '/api/state/beacon' && method === 'POST')) {
      const { updatedAt, state } = await request.json();
      const { accepted, current } = store.put(updatedAt, state);
      return json({ accepted, updatedAt: current.updatedAt }, accepted ? 200 : 409);
    }
    if (route === '/api/snapshots' && method === 'GET') return json(store.snapshots());
    if (/^\/api\/snapshots\/\d+$/.test(route) && method === 'GET') {
      const snapshot = store.snapshot(route.split('/').pop());
      return json(snapshot, snapshot ? 200 : 404);
    }
    if (route === '/api/scores' || route.startsWith('/api/scores/')) {
      const scores = libraryData.scores;
      const [, , , id, file] = route.split('/');
      if (!id && method === 'GET') return json(scores.list());
      if (!id && method === 'POST') return json(scores.save(await request.json()));
      if (id && !file && method === 'GET') {
        const score = scores.get(id);
        return json(score, score ? 200 : 404);
      }
      if (id && !file && method === 'PATCH') {
        const score = scores.update(id, await request.json());
        return json(score, score ? 200 : 404);
      }
      if (id && !file && method === 'DELETE') return json({ deleted: scores.remove(id) });
      if (id && file && method === 'GET') {
        const svg = scores.file(id, file);
        if (svg) return new Response(svg, { headers: { 'content-type': 'image/svg+xml' } });
      }
      return json(null, 404);
    }
    if (route.startsWith('/photos/') && config.photos && method === 'GET') {
      const name = decodeURIComponent(route.slice('/photos/'.length));
      const type = mediaTypes[path.extname(name).toLowerCase()];
      const file = path.join(config.photos, name);
      if (name === path.basename(name) && type && fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()) {
        return new Response(await fs.promises.readFile(file), { headers: { 'content-type': type } });
      }
      return json(null, 404);
    }
    if (route.startsWith('/api/')) return json(null, 404);
    const file = path.resolve(dist, '.' + decodeURIComponent(route === '/' ? '/index.html' : route));
    if (!contains(dist, file) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return json(null, 404);
    const ext = path.extname(file).toLowerCase();
    const contentType = staticMimeTypes[ext] || 'application/octet-stream';
    return new Response(await fs.promises.readFile(file), {
      status: 200,
      headers: { 'content-type': contentType },
    });
  } catch (error) {
    return json({ error: error.message }, 400);
  }
}

function openWindow() {
  const iconPath = path.join(root, 'assets', 'kilohour-icon.png');
  window = new BrowserWindow({
    title: '1000 小时 · KiloHour',
    width: 1320,
    height: 900,
    minWidth: 720,
    minHeight: 560,
    backgroundColor: '#171820',
    icon: iconPath,
    ...(process.platform === 'darwin' && {
      titleBarStyle: 'hidden',
      trafficLightPosition: { x: 16, y: 25 },
    }),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
  });
  if (process.platform === 'darwin' && app.dock) {
    try {
      const { nativeImage } = require('electron');
      const icon = nativeImage.createFromPath(iconPath);
      if (!icon.isEmpty()) app.dock.setIcon(icon);
    } catch {
      // ignore
    }
  }
  window.webContents.on('before-input-event', (event, input) => {
    const primary = process.platform === 'darwin' ? input.meta && !input.control : input.control && !input.meta;
    const functionKey = input.key === 'F5' && !input.meta && (process.platform !== 'darwin' || !input.control);
    if (input.alt || input.isComposing || (!functionKey && !(primary && input.key.toLowerCase() === 'r'))) return;

    event.preventDefault();
    if (!development || input.type !== 'keyDown' || input.isAutoRepeat) return;
    if (input.shift || (functionKey && input.control)) window.webContents.reloadIgnoringCache();
    else window.webContents.reload();
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(origin + '/')) event.preventDefault();
  });
  window.on('closed', () => { window = null; });
  void window.loadURL(origin + '/');
}

function showMainWindow() {
  if (!window) {
    if (store) openWindow();
    return;
  }
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}

async function boot() {
  const [{ createStore }, { openLibraryData, validateRecipes, writeJson }] = await Promise.all([
    import('../server/store.mjs'), import('./library-data.mjs'),
  ]);
  const openStore = (dir, data) => createStore(dir, { persistence: {
    get: () => data.data.guitar,
    put: guitar => data.saveGuitar(guitar),
  } });
  configFile = path.join(app.getPath('userData'), 'library.json');
  fs.mkdirSync(path.dirname(configFile), { recursive: true });
  config = fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {};
  library = config.library ?? path.join(app.getPath('documents'), '1000 小时资料库');
  fs.mkdirSync(library, { recursive: true });
  if (!app.isPackaged && !config.library && fs.readdirSync(library).length === 0) {
    for (const name of ['state.json', 'snapshots', 'scores']) {
      const source = path.join(root, 'data', name);
      if (fs.existsSync(source)) fs.cpSync(source, path.join(library, name), { recursive: true });
    }
  }
  const firstOpenedAt = Number.isFinite(config.firstOpenedAt) && config.firstOpenedAt > 0 ? config.firstOpenedAt :
    (fs.statSync(configFile, { throwIfNoEntry: false })?.birthtimeMs || Date.now());
  libraryData = openLibraryData(library, { ...config, firstOpenedAt });
  const { firstOpenedAt: legacyOpenedAt, milestoneCelebrationHours, ...settings } = config;
  saveConfig({ ...settings, library });
  store = openStore(library, libraryData);
  protocol.handle('fretly', handle);
  const workspaces = [['首页', '/'],
    ...skills.map(skill => [skill.name, skill.id === 'guitar' ? '/?practice' : '/?space=' + skill.id]),
    ['资料库', '/?space=library']];
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { label: '工作空间', submenu: workspaces.map(([label, route], index) => ({
      label, accelerator: index < 9 ? `CommandOrControl+${index + 1}` : undefined,
      click: () => { if (window) void window.loadURL(origin + route); },
    })) },
    { role: 'editMenu' },
    ...(development ? [{
      label: '开发',
      submenu: [
        { role: 'reload', label: '刷新' },
        { role: 'forceReload', label: '强制刷新' },
      ],
    }] : []),
    { role: 'windowMenu' },
  ]));
  const trusted = event => event.senderFrame === window?.webContents.mainFrame &&
    event.senderFrame.url.startsWith(origin + '/');
  function register(channel, action) {
    ipcMain.handle(channel, (event, ...args) => {
      if (!trusted(event)) throw new Error('无法访问资料库');
      return action(...args);
    });
  }
  register('window:toggle-fullscreen', () => window.setFullScreen(!window.isFullScreen()));
  register('window:set-fullscreen', value => {
    const previous = window.isFullScreen();
    window.setFullScreen(Boolean(value));
    return previous;
  });
  register('library:claim-milestone', hours => {
    if (!Number.isInteger(hours) || hours < 0 || hours > 1000) throw new Error('无效的里程碑');
    const achievements = libraryData.data.achievements;
    const previous = achievements.milestoneCelebrationHours;
    if (previous !== null && hours <= previous) return false;
    libraryData.update({ achievements: { ...achievements, milestoneCelebrationHours: hours } });
    return previous !== null;
  });
  register('library:overview', legacyRecipes => {
    if (legacyRecipes !== undefined && libraryData.data.recipes === null) {
      libraryData.update({ recipes: validateRecipes(legacyRecipes) });
    }
    return overview();
  });
  register('library:skill-session', addSkillSession);
  register('library:save-recipes', recipes => {
    libraryData.update({ recipes: validateRecipes(recipes) });
    return libraryData.data.recipes;
  });
  register('library:export', async localGuitar => {
    const selected = await dialog.showSaveDialog(window, {
      title: '导出资料库备份',
      defaultPath: `1000-hours-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON 备份', extensions: ['json'] }],
    });
    if (selected.canceled) return null;
    const reserved = [configFile, ...['library-data.json', 'state.json', 'skill-log.json', 'scores', 'score-sets', 'snapshots']
      .map(name => path.join(library, name))];
    if (reserved.some(file => contains(file, path.resolve(selected.filePath)))) {
      throw new Error('请另选文件名，避免覆盖正在使用的资料库文件');
    }
    writeJson(selected.filePath, libraryData.backup(localGuitar));
    return selected.filePath;
  });
  register('library:import', async localGuitar => {
    const selected = await dialog.showOpenDialog(window, {
      title: '导入资料库备份', properties: ['openFile'],
      filters: [{ name: 'JSON 备份', extensions: ['json'] }],
    });
    if (selected.canceled) return null;
    const currentData = libraryData;
    const restored = await currentData.restore(selected.filePaths[0], localGuitar, async () => {
      const { response } = await dialog.showMessageBox(window, {
        type: 'warning',
        message: '用备份替换当前资料库？',
        detail: '当前进度、训练记录、配方、成就和导入曲谱会先备份到资料库的 backups 文件夹。',
        buttons: ['取消', '导入并替换'], defaultId: 0, cancelId: 0,
      });
      if (currentData !== libraryData) throw new Error('资料库已切换，请重新选择备份');
      return response === 1;
    });
    if (restored) store = openStore(library, libraryData);
    return restored;
  });
  register('library:open', () => shell.openPath(library));
  register('library:photos', async () => {
    const result = await dialog.showOpenDialog(window, { properties: ['openDirectory'], title: '选择摄影作品文件夹' });
    if (!result.canceled) saveConfig({ ...config, photos: result.filePaths[0] });
    return overview();
  });
  register('library:move', async () => {
    const result = await dialog.showOpenDialog(window, { properties: ['openDirectory', 'createDirectory'], title: '选择空资料库文件夹' });
    if (result.canceled) return library;
    const destination = fs.realpathSync(result.filePaths[0]);
    const source = fs.realpathSync(library);
    if (destination === source) return library;
    if (contains(source, destination) || contains(destination, source) || fs.readdirSync(destination).length) {
      throw new Error('请选择与当前资料库分开的空文件夹');
    }
    fs.cpSync(source, destination, { recursive: true, errorOnExist: true, force: false });
    const nextData = openLibraryData(destination, libraryData.data.achievements);
    const nextStore = openStore(destination, nextData);
    const nextPhotos = config.photos && contains(source, config.photos)
      ? path.join(destination, path.relative(source, config.photos)) : config.photos;
    saveConfig({ ...config, library: destination, photos: nextPhotos });
    library = destination;
    store = nextStore;
    libraryData = nextData;
    return library;
  });
  openWindow();
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // The lock uses the shared path above. An alternate profile only changes data storage.
  if (alternateProfile) app.setPath('userData', alternateProfile);
  app.on('second-instance', showMainWindow);
  app.on('activate', showMainWindow);
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.whenReady().then(boot).catch(error => {
    console.error('无法启动 1000 小时:', error);
    dialog.showErrorBox('无法启动 1000 小时', error.message);
    app.quit();
  });
}
