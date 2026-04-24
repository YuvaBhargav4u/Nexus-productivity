import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import { startServer } from "../server/index";

// Set DATABASE_URL before PrismaClient is instantiated.
// In dev, use the project-local dev.db; in production, use user data directory.
const dbPath = app.isPackaged
  ? path.join(app.getPath("userData"), "nexus.db")
  : path.join(process.cwd(), "prisma", "dev.db");

process.env.DATABASE_URL = `file:${dbPath}`;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(() => {
  ipcMain.handle("notify", (event, msg) => {
    console.log(`[IPC Notify]: ${msg}`);
    return true;
  });

  ipcMain.handle("log", (event, msg) => {
    console.log(`[IPC Log]: ${msg}`);
    return true;
  });

  startServer();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
