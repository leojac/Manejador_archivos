@echo off
setlocal

set "BACK=C:\Users\leona\Codigo\Manejador_archivos"
set "FRONT=C:\Users\leona\Codigo\manejador_archivos_front"

if not exist "%BACK%\App.py" (
    echo No se encontro el backend en "%BACK%".
    pause
    exit /b 1
)

if not exist "%BACK%\.venv\Scripts\python.exe" (
    echo No se encontro el entorno virtual del backend:
    echo "%BACK%\.venv\Scripts\python.exe"
    echo Sigue las instrucciones del README del backend para crearlo e instalar requirements.txt.
    pause
    exit /b 1
)

if not exist "%FRONT%\package.json" (
    echo No se encontro el frontend en "%FRONT%".
    pause
    exit /b 1
)

start "Backend - Manejador de archivos" /D "%BACK%" cmd /k ".venv\Scripts\python.exe App.py"
start "Frontend - Manejador de archivos" /D "%FRONT%" cmd /k "npm run dev"

endlocal
