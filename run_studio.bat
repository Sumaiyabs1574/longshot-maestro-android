@echo off
REM Runs the Target View cases on a Target Studio photo instead of the live camera stream.
REM Default: all 185 Target Studio copies in tests\04.target_studio\12.target_view (generated from
REM tests\03.target_view by pages\targetStudio\gen_studio_feed_flows.js; each copy sets env FEED=studio).
REM   run_studio.bat                                                one folder of copies, or all of them:
REM   run_studio.bat tests\04.target_studio\12.target_view\09.undo
REM   run_studio.bat tests\03.target_view\09.undo                   an original folder also runs in studio mode
REM Tags on the copies a run may want to skip (add --exclude-tags=... below):
REM   live-only   opens the live camera itself, so the copy runs on the live camera
REM   studio-video  uses the Blinker, which works on a video only in Target Studio (disabled on a photo):
REM               these copies open the newest Longshot video (env STUDIO_MEDIA=video); STUDIO-10 checks the photo
REM   no-studio   LONGSHOT-193 reopens the live camera from the Camera tab
REM The Longshot tab needs photos: if it has fewer than 3, the first flow captures 3 on the live camera.
cd /d "%~dp0"
if not exist reports mkdir reports
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=tests\04.target_studio\12.target_view"
set "CFG="
if exist "%TARGET%\" set "CFG=--config all_subfolders.cfg"
call "%~dp0pixelcheck.bat" quiet
call maestro --device R58T33LAYTB test -e FEED=studio "%TARGET%" %CFG% --format junit --output reports\studio_report.xml
pause
