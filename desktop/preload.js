const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  salvaFile: (opzioni) => ipcRenderer.invoke('salva-file', opzioni),
  apriFile: (opzioni) => ipcRenderer.invoke('apri-file', opzioni),
});
