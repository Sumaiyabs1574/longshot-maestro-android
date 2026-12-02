@echo off
REM Usage:  run.bat tests\01.location\LONGSHOT-54_prompt_displayed.yaml
REM         run.bat tests\01.location
call "%~dp0pixelcheck.bat" quiet
call maestro test %*
pause
