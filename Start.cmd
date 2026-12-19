@echo off
setlocal
cd /d "%~dp0"
if exist "..\MavenAnalyzer\jdk-17.0.21.1+2\bin\java.exe" for %%I in ("..\MavenAnalyzer\jdk-17.0.21.1+2") do set "JAVA_HOME=%%~fI"
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"
where java.exe >nul 2>&1 || (echo Install JDK 17 and set JAVA_HOME. & goto fail)
if /i "%~1"=="build" goto build
if not exist "target\DependencyManager.war" goto build
if exist "client\build\index.html" goto run
:build
call npm.cmd --prefix client ci --legacy-peer-deps --ignore-scripts --no-fund --no-audit || goto fail
call npm.cmd --prefix client run build || goto fail
call mvnw.cmd -B -ntp clean package || goto fail
echo Build complete.
if /i "%~1"=="build" exit /b 0
:run
echo After startup open http://127.0.0.1:8080/DependencyManager/
echo Press Ctrl+C to stop.
java.exe -jar target\DependencyManager.war
if not errorlevel 1 exit /b 0
:fail
pause
exit /b 1
