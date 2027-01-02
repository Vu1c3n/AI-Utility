@echo off
title Claude render worker - close this window to stop
set "B="
for /d %%d in ("%ProgramFiles%\Blender Foundation\Blender *") do if exist "%%d\blender.exe" set "B=%%d\blender.exe"
if not defined B (
  echo Blender was not found in Program Files\Blender Foundation.
  pause
  exit /b 1
)
echo Using %B%
"%B%" -b --factory-startup -Y -P "%~dp0render_worker.py"
pause
