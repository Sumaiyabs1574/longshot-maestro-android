@echo off
REM Full run that you can STOP and CONTINUE later (e.g. the next day).
REM It runs the tests folder by folder; every finished folder is written down, and the next start skips it.
REM Close Maestro Studio first: the CLI cannot use the phone while Studio holds it.
REM
REM   run_full.bat          continue the current run (or start one if there is none)
REM   run_full.bat new      throw away the progress and start a new run from the first folder
REM
REM To stop: press Ctrl+C in this window, then Y. The folder that was running is NOT marked as done,
REM so the next start runs that folder again from its first flow. Finished folders are kept.
REM
REM Results, all in one folder per run:
REM   reports\full_run_<date>_<time>\<folder>\report.html   report for each folder
REM   reports\full_run_<date>_<time>\<folder>\output\       screenshots and logs
REM   reports\full_run_<date>_<time>\summary.txt            failed / total per folder and the failed flows
REM   reports\full_run_<date>_<time>\done.txt               folders already finished
REM   reports\full_run_current.txt                          which run "continue" picks up
REM
REM Not included: tests\04.target_studio (left out of the regression too). Add it to UNITS to run it.
setlocal EnableDelayedExpansion
cd /d "%~dp0"

REM Flows with these tags are skipped (clears app data / needs a person / needs a second camera).
set "SKIP_TAGS=needs-clean-install,manual-step,needs-2-cameras,needs-silent-camera"

REM Run order. 03.target_view is split into its areas so a stop loses at most one area.
set UNITS=00.wifi_journey 00_setup 01.location 02.camera ^
 03.target_view\01.feed_display 03.target_view\02.frame_correction 03.target_view\03.measurement_setup ^
 03.target_view\04.shot_marker 03.target_view\04.shot_marker_card 03.target_view\05.group_size ^
 03.target_view\06.group_wh 03.target_view\07.adjustment_to_zero 03.target_view\08.grid_overlay ^
 03.target_view\09.undo 03.target_view\10.live_capture 03.target_view\11.gallery ^
 03.target_view\12.blinker 03.target_view\13.shooter_view_split 03.target_view\14.full_flow

REM Maestro Studio holds the phone's driver: with it open every flow fails at once ("Device server died").
tasklist /fi "imagename eq Maestro Studio.exe" | find /i "Maestro Studio.exe" >nul
if not errorlevel 1 (
  echo Maestro Studio is open. Close it completely ^(also from the system tray^), then run this again.
  endlocal
  pause
  exit /b 1
)

if not exist reports mkdir reports
set "CURRENT=reports\full_run_current.txt"
set "SESSION="
if /i not "%~1"=="new" if exist "%CURRENT%" set /p SESSION=<"%CURRENT%"
if defined SESSION if not exist "!SESSION!\" set "SESSION="

if defined SESSION (
  echo Continuing run: !SESSION!
) else (
  for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set "SESSION=reports\full_run_%%i"
  mkdir "!SESSION!"
  >"%CURRENT%" echo !SESSION!
  echo Starting new run: !SESSION!
)
if not exist "%SESSION%\done.txt" type nul >"%SESSION%\done.txt"
echo Skipping tags: %SKIP_TAGS%
echo.

set "STOP="
REM done.txt lists folders by their report-folder name (backslash -> _): findstr misreads backslashes.
for %%U in (%UNITS%) do (
  if not defined STOP (
    set "UN=%%U"
    findstr /x /l /c:"!UN:\=_!" "%SESSION%\done.txt" >nul
    if errorlevel 1 (
      call :run_unit %%U
    ) else (
      echo Already done, skipping: %%U
    )
  )
)

echo.
if defined STOP (
  echo === STOPPED at !STOP! - run run_full.bat again to continue from there ===
) else (
  echo === ALL FOLDERS DONE ===
)
call :summary
endlocal
pause
exit /b 0


:run_unit
set "U=%~1"
set "UN=%U:\=_%"
set "UOUT=%SESSION%\%UN%"
if exist "%UOUT%" rmdir /s /q "%UOUT%"
mkdir "%UOUT%"
echo ==================================================================
echo Running: tests\%U%      (%TIME:~0,5%)
echo ==================================================================
call "%~dp0pixelcheck.bat" quiet
call maestro --device R58T33LAYTB test "tests\%U%" --config all_subfolders.cfg --exclude-tags=%SKIP_TAGS% --format html-detailed --output "%UOUT%\report.html" --test-output-dir "%UOUT%\output"
REM Maestro writes the report only when the folder ran to the end (failed flows included).
REM No report = stopped or crashed: leave the folder unmarked so the next start runs it again.
if exist "%UOUT%\report.html" (
  >>"%SESSION%\done.txt" echo %UN%
) else (
  set "STOP=%U%"
)
REM The Wi-Fi journey switches Wi-Fi around; make sure it is on for the camera folders.
if /i "%U%"=="00.wifi_journey" adb shell svc wifi enable
exit /b 0


:summary
powershell -NoProfile -Command ^
  "$s = '%SESSION%'; $out = @();" ^
  "Get-ChildItem $s -Directory | Sort-Object Name | ForEach-Object {" ^
  "  $r = Join-Path $_.FullName 'report.html'; if (-not (Test-Path $r)) { $out += ('{0,-45} not finished' -f $_.Name); return }" ^
  "  $h = Get-Content $r -Raw;" ^
  "  $t = [regex]::Match($h, 'Total number of Flows</h5>\s*<h3[^>]*>(\d+)').Groups[1].Value;" ^
  "  $f = [regex]::Match($h, 'Failed Flows</h5>\s*<h3[^>]*>(\d+)').Groups[1].Value;" ^
  "  $out += ('{0,-45} failed {1,3} of {2,3}' -f $_.Name, $f, $t);" ^
  "  [regex]::Matches($h, '>([^<>]+) : (\w+)</button>') | Where-Object { $_.Groups[2].Value -ne 'SUCCESS' } | ForEach-Object { $out += ('      FAILED: ' + $_.Groups[1].Value) }" ^
  "}; $out | Set-Content (Join-Path $s 'summary.txt'); '--- summary (' + $s + '\summary.txt) ---'; $out"
exit /b 0
