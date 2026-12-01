#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const args = process.argv.slice(2);
const getArg = (prefix) => {
  const found = args.find((a) => a.startsWith(`${prefix}=`));
  return found ? found.split("=").slice(1).join("=") : "";
};

const clinicSlug = getArg("--clinic");
const url = getArg("--url") || "https://clinic-saas-zeta-six.vercel.app";
const title = getArg("--title") || (clinicSlug ? `ClinicFlow — ${clinicSlug}` : "ClinicFlow OS");

if (!clinicSlug) {
  console.log("Usage: node scripts/build-clinic-exe.mjs --clinic=<slug> [--url=https://...]");
  process.exit(1);
}

const configPath = path.join(process.cwd(), "electron", "app-config.json");
fs.writeFileSync(
  configPath,
  JSON.stringify({ url, clinicSlug, title }, null, 2),
  "utf-8"
);

console.log(`Configured electron/app-config.json for clinic "${clinicSlug}" -> ${url}/c/${clinicSlug}`);
console.log("Packaging Windows portable/installer via electron-builder...");

try {
  execSync("npx.cmd --yes electron-builder --win portable", { stdio: "inherit" });
} finally {
  // Clean temporary per-clinic config so repo remains generic
  if (fs.existsSync(configPath)) fs.unlinkSync(configPath);
}
