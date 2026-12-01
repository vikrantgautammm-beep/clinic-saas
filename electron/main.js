const { app, BrowserWindow, shell } = require("electron");

// Prevent GPU process crashes on Windows drivers / virtual displays
app.disableHardwareAcceleration();

const baseUrl = (process.env.CLINICFLOW_URL || "http://localhost:3005").replace(/\/$/, "");
const clinicArg = process.argv.find((arg) => arg.startsWith("--clinic="));
const clinicSlug = clinicArg ? clinicArg.split("=")[1] : process.env.CLINIC_SLUG;

const TARGET_URL = clinicSlug ? `${baseUrl}/c/${clinicSlug}` : `${baseUrl}/login`;

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    title: clinicSlug
      ? `ClinicFlow OS — ${clinicSlug}`
      : "ClinicFlow OS — Practice & Agency Software",
    backgroundColor: "#070b14",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.loadURL(TARGET_URL);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
