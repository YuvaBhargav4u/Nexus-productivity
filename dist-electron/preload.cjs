let electron = require("electron");
//#region electron/preload.ts
electron.contextBridge.exposeInMainWorld("versions", {
	node: () => process.versions.node,
	chrome: () => process.versions.chrome,
	electron: () => process.versions.electron
});
electron.contextBridge.exposeInMainWorld("electron", {
	notify: (msg) => electron.ipcRenderer.invoke("notify", msg),
	log: (msg) => electron.ipcRenderer.invoke("log", msg)
});
//#endregion
