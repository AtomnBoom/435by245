const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('AegisDesktop', {
    getAgentUrl: () => `http://localhost:8190`,
    onWindowBlur: (callback) => ipcRenderer.on('app-blur', (_event) => callback()),
    getKeyboardLayout: () => ipcRenderer.invoke('get-keyboard-layout')
});
