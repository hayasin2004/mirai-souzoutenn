@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================================
echo   Mirai Voice Studio  ワンクリック自動セットアップ
echo ============================================================
echo.
echo [注意] 動作には NVIDIA GPU (VRAM 8GB以上推奨) とインターネット接続が必要です。
echo        初回は PyTorch や AIモデルのダウンロードで 5〜15分 ほどかかります。
echo.

REM --- 1. Python 3.10 / 3.11 の検出 ---
set "PY_CMD="
py -3.10 -c "import sys; assert sys.version_info[:2] == (3, 10)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3.10"

if not defined PY_CMD (
    py -3.11 -c "import sys; assert sys.version_info[:2] == (3, 11)" >nul 2>&1
    if not errorlevel 1 set "PY_CMD=py -3.11"
)

if not defined PY_CMD (
    python -c "import sys; assert sys.version_info[:2] in ((3, 10), (3, 11))" >nul 2>&1
    if not errorlevel 1 set "PY_CMD=python"
)

if not defined PY_CMD (
    echo [1/6] Python 3.10 が見つかりませんでした。winget で自動インストールを試みます...
    where winget >nul 2>&1
    if not errorlevel 1 (
        winget install -e --id Python.Python.3.10 --accept-package-agreements --accept-source-agreements
        echo.
        echo Python 3.10 のインストールが完了しました。
        echo 環境変数を反映するため、このウィンドウを閉じてからもう一度「1_セットアップ.bat」を実行してください。
        pause
        exit /b 0
    ) else (
        echo [エラー] Python 3.10 または 3.11 が見つかりません。
        echo 公式サイトから Python 3.10 をインストール（「Add Python to PATH」にチェック）してから再実行してください:
        echo   https://www.python.org/downloads/release/python-31011/
        pause
        exit /b 1
    )
)

echo [1/6] 使用する Python: %PY_CMD%

REM --- 2. 仮想環境 (.venv) の作成 ---
set "VENV_DIR=%~dp0.venv"
set "VENV_PY=%VENV_DIR%\Scripts\python.exe"
if not exist "%VENV_PY%" (
    echo [2/6] 仮想環境 (.venv) を作成しています...
    %PY_CMD% -m venv "%VENV_DIR%"
    if errorlevel 1 (
        echo [エラー] 仮想環境の作成に失敗しました。
        pause
        exit /b 1
    )
) else (
    echo [2/6] 既存の仮想環境 (.venv) を使用します。
)

"%VENV_PY%" -m pip install --upgrade pip

REM --- 3. PyTorch (CUDA 12.4) & 必要パッケージのインストール ---
echo.
echo [3/6] PyTorch (CUDA 12.4) と依存ライブラリをインストールしています...
"%VENV_PY%" -c "import torch; assert torch.cuda.is_available()" >nul 2>&1
if errorlevel 1 (
    "%VENV_PY%" -m pip install torch==2.6.0 torchvision==0.21.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
    if errorlevel 1 (
        echo [警告] CUDA版 PyTorch のインストールに失敗しました。通常版をインストールします...
        "%VENV_PY%" -m pip install torch torchvision torchaudio
    )
) else (
    echo [OK] CUDA対応 PyTorch はすでにインストール済みです。
)

"%VENV_PY%" -m pip install -r "%~dp0requirements.txt"
if errorlevel 1 (
    echo [エラー] requirements.txt のインストールに失敗しました。
    pause
    exit /b 1
)

echo.
echo [任意] ローカル音声クローンエンジン (Coqui XTTS-v2) を確認・導入しています...
"%VENV_PY%" -c "import TTS, cutlet, fugashi, unidic_lite" >nul 2>&1
if errorlevel 1 (
    "%VENV_PY%" -m pip install coqui-tts cutlet fugashi unidic-lite
    if errorlevel 1 (
        echo [警告] ローカルTTSの導入をスキップしました（Fish Audio / Gemini TTS はそのまま利用できます）。
    )
)

REM --- 4. Ditto TalkingHead の取得 & Windows高速化パッチ適用 ---
echo.
set "DITTO_TARGET=%~dp0ditto-talkinghead"
if exist "%~dp0..\ditto-talkinghead\stream_pipeline_offline.py" (
    set "DITTO_TARGET=%~dp0..\ditto-talkinghead"
)

if not exist "%DITTO_TARGET%\stream_pipeline_offline.py" (
    echo [4/6] Ditto TalkingHead を GitHub から取得しています...
    where git >nul 2>&1
    if errorlevel 1 (
        echo [エラー] Git がインストールされていません。
        echo 公式サイトまたは winget で Git をインストールしてから再実行してください:
        echo   https://git-scm.com/download/win
        pause
        exit /b 1
    )
    git clone https://github.com/antgroup/ditto-talkinghead "%DITTO_TARGET%"
    if errorlevel 1 (
        echo [エラー] Ditto TalkingHead のクローンに失敗しました。
        pause
        exit /b 1
    )
    if exist "%~dp0patches\ditto_windows_opt.patch" (
        echo [4/6] Windows / 高速化パッチを適用しています...
        git -C "%DITTO_TARGET%" apply --ignore-whitespace "%~dp0patches\ditto_windows_opt.patch"
        if errorlevel 1 (
            echo [警告] パッチ適用で一部スキップが発生しました（通常版のまま続行します）。
        ) else (
            echo [OK] 高速化パッチを適用しました！
        )
    )
) else (
    echo [4/6] Ditto TalkingHead はすでに配置済みです: %DITTO_TARGET%
)

REM --- 5. Ditto PyTorch モデルの自動ダウンロード ---
echo.
echo [5/6] Ditto TalkingHead の AI モデルを確認・ダウンロードしています...
"%VENV_PY%" "%~dp0setup_models.py"
if errorlevel 1 (
    echo [エラー] AI モデルのダウンロードに失敗しました。ネット環境を確認してもう一度実行してください。
    pause
    exit /b 1
)

REM --- 6. .env ファイルの準備 ---
echo.
if not exist "%~dp0.env" (
    if exist "%~dp0.env.example" (
        copy /Y "%~dp0.env.example" "%~dp0.env" >nul
        echo [6/6] .env ファイルを作成しました！
        echo       これから開くメモ帳に GEMINI_API_KEY / FISH_API_KEY を貼り付けて保存してください。
        start "" notepad.exe "%~dp0.env"
    )
) else (
    echo [6/6] .env ファイルはすでに存在します。
)

echo.
echo ============================================================
echo   セットアップが完了しました！
echo   次回からは「2_起動.bat」をダブルクリックするだけで起動します。
echo ============================================================
echo.
pause
