# Mirai Voice Studio

**本人の顔・声・人格でリアルタイム対話する分身AIスタジオ**（未来創造展 展示システム）

カメラ撮影・音声録音・AIインタビューによって本人の分身AIを作成し、ハンズフリー音声対話・感情連動リップシンク映像（Ditto TalkingHead）・展示用エンディング質問＆リアルタイム統計までをオールインワンで体験できます。

---

## 動作環境（推奨）
- **OS**: Windows 10 / 11 (64-bit)
- **GPU**: NVIDIA GPU（VRAM 8GB 以上推奨・CUDA 対応）
- **必須ツール**: [Git for Windows](https://git-scm.com/download/win)（※ Python 3.10 が未導入の場合はセットアップ時に自動導入を試みます）
- **任意（完全オフライン対話を使う場合）**: [Ollama](https://ollama.com/) をインストールし、`ollama pull gemma3:12b` を実行

---

## かんたん導入手順（初回のみ・約5〜15分）

1. このリポジトリを GitHub からダウンロード（`git clone` または **Code → Download ZIP** を解凍）。
2. フォルダ内の **`1_セットアップ.bat`** をダブルクリックします。
   - Python 仮想環境（`.venv`）の作成
   - PyTorch (CUDA 12.4) と依存ライブラリのインストール
   - Ditto TalkingHead の取得・Windows高速化パッチ適用・AIモデル自動ダウンロード
   - `.env` ファイルの作成（メモ帳が自動で開きます）
3. 開いた `.env` ファイルに API キーを入力して保存します：
   - `GEMINI_API_KEY`: [Google AI Studio](https://aistudio.google.com/app/apikey) で取得（無料枠あり）
   - `FISH_API_KEY`: [Fish Audio](https://fish.audio/app/api-keys) で取得

---

## 起動方法（2回目以降）

フォルダ内の **`2_起動.bat`** をダブルクリックするだけです！
自動でローカルサーバーが起動し、ブラウザで `http://127.0.0.1:5000` が開きます。

---

## 主な機能
- **🚀 かんたん分身AI作成**: 顔写真撮影・音声録音・アンケートで一括登録
- **🧬 人格インタビュー**: AIの質問に普段通り答えるだけで `persona.txt` を自動生成＆なりきりテスト
- **💬 リアルタイム音声＆映像対話**:
  - 会話AI：Google Gemini / ローカルLLM（Ollama）切替対応
  - 音声クローン：Fish Audio / Gemini 3.8 TTS / ローカルGPU TTS（Coqui XTTS-v2）切替対応
  - 映像生成：Ditto TalkingHead による感情タグ連動リップシンク・0ms即時相槌・傾聴うなずき
- **🎬 映像出力専用画面 (`/avatar`)**: 展示モニター用の別ウィンドウ同期表示
- **🎭 展示エンディング＆リアルタイム統計**: 指定往復後に最後の質問へ自動移行し、2択ワンタップ投票＆リアルタイム集計グラフ・選択別お礼動画を両画面同期表示
- **🎚️ 展示会場ノイズ対策**: 5段階騒音カットスライダー＋長押し録音（PTT）

---

## 注意事項
- 自分の声・顔、または本人の同意を得た素材のみを使用してください。
- `.env`（APIキー）と `voices.json` は Git にコミットしないでください（`.gitignore` 設定済み）。
