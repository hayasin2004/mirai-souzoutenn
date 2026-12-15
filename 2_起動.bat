@echo off
chcp 65001 > nul
setlocal
cd /d "%~dp0"

REM --- 仮想環境の自動検出（ローカル .venv 優先、旧構成の隣フォルダ .venv にも対応） ---
set "PY_EXE="
if exist "%~dp0.venv\Scripts\python.exe" (
    set "PY_EXE=%~dp0.venv\Scripts\python.exe"
) else if exist "%~dp0..\ditto-talkinghead\.venv\Scripts\python.exe" (
    set "PY_EXE=%~dp0..\ditto-talkinghead\.venv\Scripts\python.exe"
) else if exist "%~dp0ditto-talkinghead\.venv\Scripts\python.exe" (
    set "PY_EXE=%~dp0ditto-talkinghead\.venv\Scripts\python.exe"
)

if not defined PY_EXE (
    echo [エラー] Python 仮想環境が見つかりません。
    echo 先に「1_セットアップ.bat」をダブルクリックして初回セットアップを実行してください！
    pause
    exit /b 1
)

REM --- .env チェック ---
if not exist "%~dp0.env" (
    if exist "%~dp0.env.example" (
        copy /Y "%~dp0.env.example" "%~dp0.env" >nul
        echo [案内] .env ファイルを作成しました。APIキーを入力して保存してから起動してください。
        start "" notepad.exe "%~dp0.env"
        pause
    )
)

REM --- Ollama が入っていればバックグラウンド起動 ---
if exist "%LOCALAPPDATA%\Programs\Ollama\ollama.exe" (
    tasklist /FI "IMAGENAME eq ollama.exe" 2>NUL | find /I "ollama.exe" >NUL
    if errorlevel 1 (
        echo ローカルLLM (Ollama) をバックグラウンドで起動しています...
        start "" /B "%LOCALAPPDATA%\Programs\Ollama\ollama.exe" serve >nul 2>&1
    )
)

echo ============================================================
echo   Mirai Voice Studio + Ditto TalkingHead を起動します...
echo   ブラウザが自動で開きます（終了は Ctrl+C またはウィンドウを閉じる）
echo ============================================================
"%PY_EXE%" "%~dp0app.py"
pause
