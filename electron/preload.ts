import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("versions", {
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron,
});

contextBridge.exposeInMainWorld("electron", {
  notify: (msg: string) => ipcRenderer.invoke("notify", msg),
  log: (msg: string) => ipcRenderer.invoke("log", msg),
});
