const { app, BrowserWindow, Menu, session, dialog } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win;
let windowShown = false;

function showGame() {
  if (!win || win.isDestroyed() || windowShown) return;
  windowShown = true;
  win.show();
  win.focus();
}

function showStartupError(title, message) {
  if (win && !win.isDestroyed()) showGame();
  dialog.showErrorBox(title, message);
}

function create() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    const isLocal = url.startsWith('file:') ||
      url.startsWith('devtools:') ||
      url.startsWith('data:') ||
      url.startsWith('blob:');
    callback({ cancel: !isLocal });
  });

  Menu.setApplicationMenu(null);
  const icon = path.join(__dirname, 'icon.png');

  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 640,
    minHeight: 300,
    show: false,
    icon,
    backgroundColor: '#101b2a',
    title: 'RIFTRUNNER',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: true
    }
  });

  win.once('ready-to-show', showGame);
  win.webContents.once('did-finish-load', showGame);
  win.webContents.on('did-fail-load', (event, code, description, url, isMainFrame) => {
    if (isMainFrame) {
      showStartupError('RIFTRUNNER could not load', description + ' (' + code + ')');
    }
  });
  win.webContents.on('render-process-gone', (event, details) => {
    showStartupError('RIFTRUNNER stopped unexpectedly',
      'The game window stopped. Reason: ' + (details.reason || 'unknown') +
      '. You can close the game and try again.');
  });
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i'))) {
      win.webContents.openDevTools({ mode: 'detach' });
      event.preventDefault();
      return;
    }
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });

  win.loadFile(path.join(__dirname, 'index.html')).catch(error => {
    showStartupError('RIFTRUNNER could not start', String(error && error.message || error));
  });

  // Fallback in case Chromium never emits ready-to-show.
  setTimeout(() => {
    if (win && !win.isDestroyed() && !windowShown) {
      showGame();
    }
  }, 5000);
}

const lock = app.requestSingleInstanceLock();
if (!lock) {
  app.quit();
} else {
  app.whenReady().then(create).catch(error => {
    dialog.showErrorBox('RIFTRUNNER startup error', String(error && error.message || error));
  });
}

app.on('window-all-closed', () => app.quit());