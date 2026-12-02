@echo off
REM Usage:  wifi.bat bs23 | hawk | off | on | status
call "%~dp0wifi_config.bat"

if /i "%1"=="off" (
  adb shell svc wifi disable
  timeout /t 4 /nobreak >nul
  goto status
)
if /i "%1"=="on" (
  adb shell svc wifi enable
  timeout /t 6 /nobreak >nul
  goto status
)
if /i "%1"=="bs23" (
  adb shell svc wifi enable
  timeout /t 3 /nobreak >nul
  adb shell "cmd wifi connect-network '%BS23_SSID%' wpa2 '%BS23_PASS%'"
  timeout /t 10 /nobreak >nul
  goto status
)
if /i "%1"=="hawk" (
  adb shell svc wifi enable
  timeout /t 3 /nobreak >nul
  adb shell "cmd wifi connect-network '%HAWK_SSID%' wpa2 '%HAWK_PASS%'"
  timeout /t 10 /nobreak >nul
  goto status
)

:status
echo ---- current Wi-Fi state ----
adb shell "dumpsys wifi | grep -m1 mWifiInfo"
