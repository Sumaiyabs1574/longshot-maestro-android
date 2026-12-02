@echo off
REM Runs the Target View areas with the stream in Split Screen (Shooter View):
REM every flow that opens a camera stream opens Split Screen first, and feed taps move into the camera panel.
REM   run_split.bat                       all areas below
REM   run_split.bat tests\03.target_view\09.undo       one folder or one flow
REM Skipped: tag landscape (Split Screen is measured in portrait only) and tag no-split
REM (front camera permission cases: Split Screen already uses the front camera).
if not exist reports mkdir reports
set FOLDERS=%*
if "%FOLDERS%"=="" set FOLDERS=tests\03.target_view\02.frame_correction tests\03.target_view\03.measurement_setup tests\03.target_view\04.shot_marker tests\03.target_view\04.shot_marker_card tests\03.target_view\05.group_size tests\03.target_view\06.group_wh tests\03.target_view\07.adjustment_to_zero tests\03.target_view\08.grid_overlay tests\03.target_view\09.undo tests\03.target_view\10.live_capture tests\03.target_view\11.gallery tests\03.target_view\12.blinker
call "%~dp0pixelcheck.bat" quiet
call maestro test -e LAYOUT=split --exclude-tags=landscape,no-split --format junit --output reports\split_report.xml %FOLDERS%
pause
