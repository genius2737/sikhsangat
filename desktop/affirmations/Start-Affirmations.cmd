@echo off
rem Opens Positive affirmations. Nothing is installed and nothing is sent anywhere.
rem -ExecutionPolicy Bypass counts for this one start only: no setting of the computer is changed.
if exist "%~dp0Affirmations.ps1" if exist "%~dp0lines.json" if exist "%~dp0Silent.cs" if exist "%~dp0Reader.cs" goto run
echo The other files are not beside this one.
echo In the Downloads folder, right-click the zip, choose Extract All, and open Start-Affirmations in the new folder.
pause
exit /b 1
:run
start "" powershell.exe -NoProfile -Sta -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0Affirmations.ps1"
