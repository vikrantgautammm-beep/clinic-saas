#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const args = process.argv.slice(2);
const getArg = (prefix) => {
  const found = args.find((a) => a.startsWith(`${prefix}=`));
  return found ? found.split("=").slice(1).join("=") : "";
};

const url = getArg("--url") || "https://clinic-saas-zeta-six.vercel.app";
const configPath = path.join(process.cwd(), "electron", "app-config.json");

fs.writeFileSync(
  configPath,
  JSON.stringify(
    {
      url,
      route: "/admin",
      title: "ClinicFlow Agency Admin",
    },
    null,
    2
  ),
  "utf-8"
);

console.log(`Building ClinicFlow Agency Admin Desktop Software -> ${url}/admin`);

try {
  execSync(
    'npx.cmd electron-builder --win -c.appId=com.clinicflow.agencyadmin -c.productName="ClinicFlow Agency Admin"',
    { stdio: "inherit" }
  );
} finally {
  if (fs.existsSync(configPath)) fs.unlinkSync(configPath);
}
