@echo off
REM Starts the pixel check helper (tools\pixelcheck\server.js) if it is not running yet.
REM Flows that check markers, grid, unit chips etc. call it (pages\common\pixelCheck.yaml); without it they FAIL.
REM The run scripts call this file. Before running flows from Maestro Studio, double-click this file once.
REM   pixelcheck.bat          start (opens a small minimised window; keep it open)
REM   pixelcheck.bat quiet    same, no pause (used by the run scripts)
setlocal
cd /d "%~dp0"
powershell -NoProfile -Command "try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://127.0.0.1:7788/health).Content } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
  echo Pixel check helper already running.
  goto done
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is not installed or not on PATH: the pixel check helper cannot start.
  goto done
)
start "Longshot pixel check helper" /min node "%~dp0tools\pixelcheck\server.js"
powershell -NoProfile -Command "for ($i=0; $i -lt 20; $i++) { try { if ((Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 http://127.0.0.1:7788/health).StatusCode -eq 200) { exit 0 } } catch {} ; Start-Sleep -Milliseconds 500 } ; exit 1" >nul 2>&1
if errorlevel 1 (
  echo Pixel check helper did not start. Run: node tools\pixelcheck\server.js  to see the error.
) else (
  echo Pixel check helper started.
)
:done
if /i not "%~1"=="quiet" pause
endlocal
