@echo off
REM Runs one test folder (with its subfolders) or one flow, and writes an HTML report.
REM Close Maestro Studio first: the CLI cannot use the phone while Studio holds it.
REM
REM Usage:
REM   run_folder.bat tests\02.camera
REM   run_folder.bat tests\03.target_view                    all 14 Target View areas
REM   run_folder.bat tests\03.target_view\09.undo            one area
REM   run_folder.bat tests\00.wifi_journey needs-clean-install       skip flows with these tags
REM   run_folder.bat tests\02.camera needs-wifi-off,manual-step      several tags, comma-separated
REM
REM Each run gets its own folder, so earlier reports are kept:
REM   reports\<folder>_<date>_<time>\report.html   pass/fail per flow, failing step and error (opened at the end)
REM   reports\<folder>_<date>_<time>\output\       screenshots and logs per flow
setlocal EnableDelayedExpansion
REM Work from the project folder (the paths below are relative to it), however the script was started.
cd /d "%~dp0"

if "%~1"=="" (
  echo Usage:  run_folder.bat tests\02.camera   [tags to skip, comma-separated]
  echo Folders:
  dir /b /ad tests
  endlocal
  pause
  exit /b 1
)

REM Drop a trailing backslash so the report gets the folder's name (tests\02.camera\ -^> 02.camera).
set "TARGET=%~1"
if "%TARGET:~-1%"=="\" set "TARGET=%TARGET:~0,-1%"
if not exist "%TARGET%" (
  echo Not found: %TARGET%
  endlocal
  pause
  exit /b 1
)

REM Tags to skip: everything after the folder. cmd splits arguments at commas, so join them back.
set "TAGS="
shift
:collect_tags
if "%~1"=="" goto tags_done
if defined TAGS (set "TAGS=!TAGS!,%~1") else (set "TAGS=%~1")
shift
goto collect_tags
:tags_done

REM Maestro Studio holds the phone's driver: with it open every flow fails at once ("Device server died").
tasklist /fi "imagename eq Maestro Studio.exe" | find /i "Maestro Studio.exe" >nul
if not errorlevel 1 (
  echo Maestro Studio is open. Close it completely ^(also from the system tray^), then run this again.
  endlocal
  pause
  exit /b 1
)

REM Folder names contain dots (02.camera), so keep the whole name; a flow file loses its .yaml.
for %%F in ("%TARGET%") do set "NAME=%%~nxF"
if not exist "%TARGET%\" for %%F in ("%TARGET%") do set "NAME=%%~nF"
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set STAMP=%%i
set "OUT=reports\%NAME%_%STAMP%"
mkdir "%OUT%"

REM A folder also runs its subfolders (all_subfolders.cfg); a single flow file runs as it is.
set "CFG="
if exist "%TARGET%\" set "CFG=--config all_subfolders.cfg"
set "SKIP="
if defined TAGS set "SKIP=--exclude-tags=%TAGS%"

echo Running:       %TARGET%
if defined TAGS echo Skipping tags: %TAGS%
echo Report folder: %OUT%
echo.
REM Not %~dp0 here: the shifts above also shift %0, so %~dp0 would point at the test folder. The cd /d above
REM already put us in the project folder.
call "reset_camera_permission.bat"
call "%~dp0pixelcheck.bat" quiet
call maestro --device R58T33LAYTB test "%TARGET%" %CFG% %SKIP% --format html-detailed --output "%OUT%\report.html" --test-output-dir "%OUT%\output"

if exist "%OUT%\report.html" (
  echo Opening %OUT%\report.html
  start "" "%OUT%\report.html"
) else (
  echo No report was written - see the messages above.
)
endlocal
pause
