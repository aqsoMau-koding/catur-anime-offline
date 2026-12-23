
set "URL=http://127.1.1.0:4173"
set /a ATTEMPTS=0

start "Catur Offline Server" /D "%~dp0" cmd /k "npm run preview -- --host 127.1.1.0 --port 4173 --strictPort"

:wait_for_server
curl --silent --fail "%URL%" >nul
if not errorlevel 1 (
    start "" "%URL%"
    exit /b 0
)

set /a ATTEMPTS+=1
if %ATTEMPTS% GEQ 60 (
    echo Server belum merespons setelah 60 detik.
    exit /b 1
)

timeout /t 1 /nobreak >nul
goto wait_for_server