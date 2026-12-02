@echo off
REM One combined report from several runs (latest result per flow). See combine_report.ps1 for details.
REM   combine_report.bat                         yesterday's regression + its continuation (default)
REM   combine_report.bat reports\a reports\b     any report folders, in any order
REM Output: reports\combined_<date>_<time>\report.html and results.csv; the report opens when done.
REM Reading files only: safe to run while a test run is going (flows still running are left out).
setlocal
cd /d "%~dp0"
set "SRC="
:collect
if "%~1"=="" goto run
if defined SRC (set "SRC=%SRC%,%~1") else (set "SRC=%~1")
shift
goto collect
:run
if defined SRC (
  powershell -NoProfile -ExecutionPolicy Bypass -File combine_report.ps1 -Open -Title "Longshot combined report" -Sources "%SRC%"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File combine_report.ps1 -Open
)
endlocal
pause
