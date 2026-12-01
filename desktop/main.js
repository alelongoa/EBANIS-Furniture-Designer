const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const fs = require('fs');
const path = require('path');

function creaFinestra() {
  const win = new BrowserWindow({
    width: 1400,
    height: 860,
    minWidth: 1000,
    minHeight: 600,
    title: 'EBANIS Designer',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

ipcMain.handle('salva-file', async (_e, { nomePredefinito, filtri, contenuto }) => {
  const r = await dialog.showSaveDialog({ defaultPath: nomePredefinito, filters: filtri });
  if (r.canceled || !r.filePath) return { ok: false };
  fs.writeFileSync(r.filePath, contenuto, 'utf8');
  return { ok: true, percorso: r.filePath };
});

ipcMain.handle('apri-file', async (_e, { filtri }) => {
  const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: filtri });
  if (r.canceled || !r.filePaths.length) return { ok: false };
  return { ok: true, percorso: r.filePaths[0], contenuto: fs.readFileSync(r.filePaths[0], 'utf8') };
});

app.whenReady().then(() => {
  creaFinestra();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) creaFinestra();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
