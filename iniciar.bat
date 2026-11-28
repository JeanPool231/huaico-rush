@echo off
REM Huaico Rush - abre el juego en el navegador con un servidor local.
REM La camara solo funciona en localhost o https, por eso no basta con abrir el .html.
cd /d "%~dp0"
echo Huaico Rush en http://localhost:8000/index.html?v=3  (cierra esta ventana para salir)
start "" http://localhost:8000/index.html?v=3
python -m http.server 8000
if errorlevel 1 py -m http.server 8000
