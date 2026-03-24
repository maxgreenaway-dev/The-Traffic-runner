@echo off
set SCRIPT_DIR=%~dp0
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%serve.ps1" -Port 3000
if errorlevel 1 pause
