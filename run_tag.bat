@echo off
REM Usage:  run_tag.bat smoke      run_tag.bat location      run_tag.bat needs-wifi-off
call "%~dp0pixelcheck.bat" quiet
call maestro test --include-tags=%1 tests
pause
