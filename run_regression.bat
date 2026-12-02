@echo off
REM Regression: every test folder except 04.target_studio (folder list in regression.cfg).
REM Close Maestro Studio first: the CLI cannot use the phone while Studio holds it.
REM Runs on the phone (R58T33LAYTB) - an emulator may be connected too.
REM Optional: pass tags to skip, comma-separated, e.g.  run_regression.bat needs-wifi-off,manual-step
REM (%* is used, not %1: cmd splits arguments at commas, so %1 would keep only the first tag.)
REM
REM Each run gets its own folder, so earlier reports are kept:
REM   reports\regression_<date>_<time>\report.html   detailed HTML report (opened at the end)
REM   reports\regression_<date>_<time>\output\       screenshots, visual checks and logs per flow
setlocal
REM Work from the project folder (the paths below are relative to it), however the script was started.
cd /d "%~dp0"
REM Maestro Studio holds the phone's driver: with it open every flow fails at once ("Device server died").
tasklist /fi "imagename eq Maestro Studio.exe" | find /i "Maestro Studio.exe" >nul
if not errorlevel 1 (
  echo Maestro Studio is open. Close it completely ^(also from the system tray^), then run this again.
  endlocal
  pause
  exit /b 1
)
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set STAMP=%%i
set OUT=reports\regression_%STAMP%
mkdir "%OUT%"
echo Report folder: %OUT%
call "%~dp0reset_camera_permission.bat"

if "%~1"=="" (
  call "%~dp0pixelcheck.bat" quiet
  call maestro --device R58T33LAYTB test tests --config regression.cfg --format html-detailed --output "%OUT%\report.html" --test-output-dir "%OUT%\output"
) else (
  call "%~dp0pixelcheck.bat" quiet
  call maestro --device R58T33LAYTB test tests --config regression.cfg --exclude-tags=%* --format html-detailed --output "%OUT%\report.html" --test-output-dir "%OUT%\output"
)

if exist "%OUT%\report.html" (
  echo Opening %OUT%\report.html
  start "" "%OUT%\report.html"
) else (
  echo No report was written - see the messages above.
)
endlocal
pause
