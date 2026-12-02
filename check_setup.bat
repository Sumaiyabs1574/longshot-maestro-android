@echo off
echo ===== 1. Maestro =====
call maestro --version
echo.
echo ===== 2. Connected devices (you need one line ending with "device") =====
adb devices
echo.
echo ===== 3. Is Longshot installed? (you need one line) =====
adb shell pm list packages com.targetvision.longshot
echo.
pause
