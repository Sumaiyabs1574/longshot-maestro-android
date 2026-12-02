@echo off
REM Runs every test that needs no special device preparation.
if not exist reports mkdir reports
call "%~dp0pixelcheck.bat" quiet
call maestro test --exclude-tags=needs-camera,needs-wifi-off,needs-non-longshot-wifi,needs-longshot-wifi,real-device --format junit --output reports\report.xml tests
pause
