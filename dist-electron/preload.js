import { contextBridge } from "electron";
//#region electron/preload.ts
contextBridge.exposeInMainWorld("versions", {
	node: () => process.versions.node,
	chrome: () => process.versions.chrome,
	electron: () => process.versions.electron
});
//#endregion
