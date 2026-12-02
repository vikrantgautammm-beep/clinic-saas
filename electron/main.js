const fs = require("fs");
const path = require("path");
const { app, BrowserWindow, shell } = require("electron");

app.disableHardwareAcceleration();

let fileConfig = {};
try {
  const cfgPath = path.join(__dirname, "app-config.json");
  if (fs.existsSync(cfgPath)) {
    fileConfig = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
  }
} catch {
  // Ignore missing config
}

const baseUrl = (
  process.env.CLINICFLOW_URL ||
  fileConfig.url ||
  "https://clinic-saas-zeta-six.vercel.app"
).replace(/\/$/, "");

const clinicArg = process.argv.find((arg) => arg.startsWith("--clinic="));
const isAdminArg = process.argv.includes("--admin");
const clinicSlug = clinicArg
  ? clinicArg.split("=")[1]
  : process.env.CLINIC_SLUG || fileConfig.clinicSlug || "";

const TARGET_URL = fileConfig.route
  ? `${baseUrl}${fileConfig.route}`
  : isAdminArg
  ? `${baseUrl}/admin`
  : clinicSlug
  ? `${baseUrl}/c/${clinicSlug}`
  : `${baseUrl}/login`;

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    icon: path.join(__dirname, "icon.png"),
    title:
      fileConfig.title ||
      (isAdminArg
        ? "ClinicFlow Agency Admin"
        : clinicSlug
        ? `ClinicFlow OS — ${clinicSlug}`
        : "ClinicFlow OS"),
    backgroundColor: isAdminArg || fileConfig.route === "/admin" ? "#050811" : "#f5f8fc",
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
