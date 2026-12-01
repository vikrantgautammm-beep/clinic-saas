@echo off
cd /d "%~dp0"
echo Starting ClinicFlow OS Server & Desktop Software...
start "ClinicFlow Server" cmd /c "npx.cmd next start -p 3005"
timeout /t 3 /nobreak >nul
set CLINICFLOW_URL=http://localhost:3005
node electron\launch.js
