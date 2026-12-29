@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === 1/3 Construction des pages ===
python tools\build.py
if errorlevel 1 goto erreur
echo.
echo === 2/3 Controle du site ===
python tests\check_site.py
if errorlevel 1 goto erreur
echo.
echo === 3/3 Controle des cookies ===
where node >nul 2>nul
if errorlevel 1 (echo Node.js absent : controle ignore.) else (node tests\check_analytics.js)
if errorlevel 1 goto erreur
echo.
echo TERMINE : tout est OK. Tu peux faire ton commit.
pause
exit /b 0
:erreur
echo.
echo ERREUR : lis le message ci-dessus avant de continuer.
pause
exit /b 1
