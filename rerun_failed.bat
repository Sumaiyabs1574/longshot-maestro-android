@echo off
REM Runs again ONLY the flows that failed in an earlier run, with a new HTML report.
REM Close Maestro Studio first, and wait for any other run to finish (one run at a time on the phone).
REM
REM   rerun_failed.bat                                       failed flows of the newest run in reports\
REM   rerun_failed.bat reports\regression_2026-11-09_1630    failed flows of that run
REM
REM Works with reports from run_regression.bat, run_folder.bat, run_full.bat and rerun_failed.bat
REM (so you can re-run the failures of a re-run), also for a run that was stopped halfway.
REM
REM Output:
REM   reports\rerun_<date>_<time>\report.html         the new report
REM   reports\rerun_<date>_<time>\failed_flows.txt    which flows were run again
REM   reports\rerun_<date>_<time>\output\             screenshots and logs
setlocal
cd /d "%~dp0"

set "SRC=%~1"
if "%SRC%"=="" for /f "delims=" %%D in ('dir /b /ad /o-d reports 2^>nul') do if not defined SRC set "SRC=reports\%%D"
if "%SRC:~-1%"=="\" set "SRC=%SRC:~0,-1%"
if not exist "%SRC%\" (
  echo Report folder not found: %SRC%
  endlocal
  pause
  exit /b 1
)

tasklist /fi "imagename eq Maestro Studio.exe" | find /i "Maestro Studio.exe" >nul
if not errorlevel 1 (
  echo Maestro Studio is open. Close it completely ^(also from the system tray^), then run this again.
  endlocal
  pause
  exit /b 1
)

for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmmss"') do set STAMP=%%i
set "OUT=reports\rerun_%STAMP%"
echo Failed flows from: %SRC%
powershell -NoProfile -ExecutionPolicy Bypass -File rerun_failed.ps1 -Source "%SRC%" -Out "%OUT%"
if errorlevel 1 (
  endlocal
  pause
  exit /b 0
)
echo.
echo Report folder: %OUT%
call "%~dp0reset_camera_permission.bat"
call "%~dp0pixelcheck.bat" quiet
call maestro --device R58T33LAYTB test tests --config "%OUT%\rerun.cfg" --format html-detailed --output "%OUT%\report.html" --test-output-dir "%OUT%\output"

if exist "%OUT%\report.html" (
  echo Opening %OUT%\report.html
  start "" "%OUT%\report.html"
) else (
  echo No report was written - see the messages above.
)
endlocal
pause
