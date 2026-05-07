const { app, BrowserWindow, ipcMain } = require('electron');
const drivelist = require('drivelist');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 580,
    height: 720,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('index.html');
  win.setTitle('WebBoot Maker v3.6');
}

// IPC: Recebe requisição do frontend e retorna lista de USBs
ipcMain.handle('fetch-usb-drives', async () => {
  try {
    const drives = await drivelist.list();
    // Filtra apenas removíveis/USBs e formata para a UI
    return drives
      .filter(d => d.isUSB && d.isRemovable)
      .map(d => ({
        id: d.device,
        label: `${d.description || 'Dispositivo Desconhecido'} (${(d.size / 1e9).toFixed(1)} GB)`,
        mount: d.mountpoints.map(mp => mp.path).join(', ') || 'Não montado',
        sizeBytes: d.size
      }));
  } catch (error) {
    return { error: error.message };
  }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});