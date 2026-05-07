const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('usbApi', {
  getDrives: () => ipcRenderer.invoke('fetch-usb-drives')
});