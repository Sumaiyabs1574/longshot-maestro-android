@echo off
REM Runs every Wi-Fi journey case as its own flow. A failed case does not stop the others.
REM Quit Maestro Studio first: maestro test cannot start while Studio is running.
REM 14_fresh_install clears the app's data, so it is left out. Run it on its own:
REM   run.bat tests\00.wifi_journey\14_fresh_install.yaml
call maestro test tests\00.wifi_journey --exclude-tags=needs-clean-install
if errorlevel 1 goto failed

echo === ALL CASES PASSED ===
call wifi.bat on
pause
exit /b 0

:failed
echo === A CASE FAILED - see the list above ===
call wifi.bat on
pause
exit /b 1
