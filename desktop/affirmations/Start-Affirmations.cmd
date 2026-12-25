@echo off
rem Opens Positive affirmations. Nothing is installed and nothing is sent anywhere.
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0Affirmations.ps1"
