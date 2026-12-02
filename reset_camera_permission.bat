@echo off
REM Makes Android ask for Longshot's phone-camera permission again (front camera / Shooter View).
REM After the permission was denied (LONGSHOT-65, LONGSHOT-440, earlier runs) Android marks it "don't ask
REM again" and denies it silently, so the dialog never shows and LONGSHOT-64 / 65 fail. Maestro's
REM "camera: unset" only takes the permission away; it does not clear that mark. This clears it.
REM Called by run_folder.bat, run_regression.bat, rerun_failed.bat and run_full.bat before they run tests.
REM Never stops a run: if the phone is not reachable it just prints a note.
adb -s R58T33LAYTB shell pm clear-permission-flags com.targetvision.longshot android.permission.CAMERA user-set user-fixed >nul 2>&1
if errorlevel 1 (
  echo Note: could not reset the camera permission on the phone ^(LONGSHOT-64/65 may not see the dialog^).
) else (
  echo Camera permission reset: Android will ask again.
)
exit /b 0
