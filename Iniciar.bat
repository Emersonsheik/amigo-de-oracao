@echo off
rem Serve o index.html na rede local: os celulares no mesmo Wi-Fi entram pelo endereco mostrado.
cd /d "%~dp0"
set IP=localhost
for /f %%i in ('powershell -NoProfile -Command "Get-NetIPConfiguration | Where-Object IPv4DefaultGateway | ForEach-Object { $_.IPv4Address.IPAddress } | Select-Object -First 1"') do set IP=%%i
echo.
echo   Roda no ar: http://%IP%:8000/
echo   Abra esse endereco nos celulares (mesmo Wi-Fi). Se o Windows perguntar, permita o Python na rede privada.
echo   Ctrl+C para parar.
echo.
rem abre o navegador pelo IP da rede, assim "Copiar o link da roda" gera um link que funciona nos celulares
start "" /b cmd /c "ping -n 2 127.0.0.1 >nul & start "" http://%IP%:8000/"
python -m http.server 8000 --bind 0.0.0.0
