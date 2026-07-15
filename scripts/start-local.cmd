@echo off
cd /d "%~dp0.."
set CI=1
echo [%date% %time%] Starting local API and Expo web...>local-dev.out.log
call npm.cmd run dev 1>>local-dev.out.log 2>>local-dev.err.log
