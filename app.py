"""
Mirai Voice Studio - バックエンドサーバー
1. クローン音声によるテキスト読み上げ (TTS)
2. Gemini API を使った「人格コピーAI」との音声対話 (Chat + TTS)

起動:
  python app.py                 # http://127.0.0.1:5000 が自動で開きます
"""

import argparse
import base64
import os
import re
import threading
import time
import webbrowser
from pathlib import Path

import httpx
from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request, send_from_directory
from fishaudio import FishAudio
from fishaudio.exceptions import (
    APIError,
    AuthenticationError,
    FishAudioError,
    NotFoundError,
    RateLimitError,
)
from datetime import datetime
from fishaudio.types import TTSConfig

from voice_clone import BASE_DIR, DEFAULT_MODEL, load_voices, resolve_voice_id, save_voices
from persona_manager import (
    create_persona,
    delete_persona,
    get_persona,
    list_personas,
    save_persona_text as pm_save_persona_text,
)

load_dotenv(BASE_DIR / ".env")

WEB_DIR = BASE_DIR / "web"
VOICE_SAMPLES_DIR = BASE_DIR / "voice_samples"
VOICE_SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
PERSONA_FILE = BASE_DIR / "persona.txt"
MAX_TEXT_LENGTH = 1000
SPEED_RANGE = (0.5, 2.0)

_voice_sample_cache: dict[str, bytes] = {}
_gemini_voice_key_cache: dict[str, str] = {}


def _clean_reference_wav_bytes(wav_bytes: bytes, max_duration_sec: float = 15.0) -> bytes:
    """参照WAVから無音区間を除去し、声質特徴が最もクリアな発話区間 (24kHz 16-bit PCM mono) に整形する"""
    try:
        import io
        import librosa
        import numpy as np
        import soundfile as sf

        y, sr = sf.read(io.BytesIO(wav_bytes), dtype="float32")
        if y.ndim > 1:
            y = np.mean(y, axis=1)
        if sr != 24000:
            y = librosa.resample(y, orig_sr=sr, target_sr=24000)
            sr = 24000

        intervals = librosa.effects.split(y, top_db=25, frame_length=1024, hop_length=256)
        if len(intervals) > 0:
            pause = np.zeros(int(0.06 * sr), dtype=np.float32)
            chunks = []
            total_len = 0
            max_samples = int(max_duration_sec * sr)
            for s_i, e_i in intervals:
                seg = y[s_i:e_i]
                if len(seg) < int(0.08 * sr):
                    continue
                chunks.append(seg)
                chunks.append(pause)
                total_len += len(seg) + len(pause)
                if total_len >= max_samples:
                    break
            if chunks:
                y = np.concatenate(chunks)[:max_samples]

        peak = float(np.max(np.abs(y))) if len(y) else 0.0
        if peak > 1e-4:
            y = (y / peak * 0.89).astype(np.float32)

        buf = io.BytesIO()
        sf.write(buf, y, 24000, subtype="PCM_16", format="WAV")
        return buf.getvalue()
    except Exception as e:
        print(f"[WARN] 参照WAV無音トリミングスキップ: {e}", flush=True)
        return wav_bytes


def _save_voice_sample_wav(voice_name: str, raw_audio_bytes: bytes, input_ext: str = ".webm") -> str:
    """アップロードまたは録音された音声を Gemini ReplicatedVoice / ローカルクローン用の 24kHz 16-bit PCM mono WAV (無音除去済) として保存"""
    import subprocess
    import imageio_ffmpeg
    safe_stem = re.sub(r'[\\/:*?"<>|]', "_", voice_name)
    out_filename = f"{safe_stem}.wav"
    out_path = VOICE_SAMPLES_DIR / out_filename
    tmp_in = VOICE_SAMPLES_DIR / f"tmp_{int(time.time() * 1000)}{input_ext or '.webm'}"
    try:
        tmp_in.write_bytes(raw_audio_bytes)
        ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
        subprocess.run(
            [
                ffmpeg_exe,
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(tmp_in),
                "-t",
                "30",
                "-ar",
                "24000",
                "-ac",
                "1",
                "-acodec",
                "pcm_s16le",
                str(out_path),
            ],
            check=True,
        )
        cleaned_bytes = _clean_reference_wav_bytes(out_path.read_bytes(), max_duration_sec=15.0)
        out_path.write_bytes(cleaned_bytes)
        _voice_sample_cache[voice_name] = cleaned_bytes
        _gemini_voice_key_cache.pop(voice_name, None)
        return out_filename
    finally:
        if tmp_in.exists():
            try:
                tmp_in.unlink()
            except Exception:
                pass


def get_voice_sample_wav_bytes(voice_name: str) -> bytes | None:
    """指定された声のサンプルWAVバイト列を取得（キャッシュ付き・無音除去正規化・既存音声からの自動変換対応）"""
    if voice_name in _voice_sample_cache:
        return _voice_sample_cache[voice_name]

    voices = load_voices()
    v_info = voices.get(voice_name) or {}
    sample_wav = v_info.get("sample_wav", "")
    if sample_wav and (VOICE_SAMPLES_DIR / sample_wav).exists():
        b = _clean_reference_wav_bytes((VOICE_SAMPLES_DIR / sample_wav).read_bytes())
        _voice_sample_cache[voice_name] = b
        return b

    safe_stem = re.sub(r'[\\/:*?"<>|]', "_", voice_name)
    candidate_wav = VOICE_SAMPLES_DIR / f"{safe_stem}.wav"
    if candidate_wav.exists():
        b = _clean_reference_wav_bytes(candidate_wav.read_bytes())
        _voice_sample_cache[voice_name] = b
        return b

    # 既存の source ファイル (例: test.mp3) が BASE_DIR にあれば自動変換
    src_name = v_info.get("source", "")
    if src_name and (BASE_DIR / src_name).exists():
        try:
            raw_b = (BASE_DIR / src_name).read_bytes()
            ext = Path(src_name).suffix.lower() or ".mp3"
            _save_voice_sample_wav(voice_name, raw_b, ext)
            return _voice_sample_cache.get(voice_name)
        except Exception as e:
            print(f"[WARN] サンプル音声変換失敗 ({voice_name}): {e}", flush=True)

    # すでに Fish Audio に登録済みの声でローカルWAVが未保存の場合は、1回だけサンプル音声を生成して保存
    fish_id = v_info.get("id", "")
    if fish_id and not fish_id.startswith("gemini_local:"):
        try:
            fish_client = get_fish_client()
            ref_audio = fish_client.tts.convert(
                text="こんにちは！今日は来てくれてありがとう。普段は好きなことをしたり、おいしいものを食べたりして過ごしてるよ。なんでも気軽に話しかけてね。",
                reference_id=fish_id,
                config=TTSConfig(format="mp3", latency="balanced"),
                model=DEFAULT_MODEL,
            )
            if not isinstance(ref_audio, bytes):
                ref_audio = b"".join(ref_audio)
            saved_wav = _save_voice_sample_wav(voice_name, ref_audio, ".mp3")
            v_info["sample_wav"] = saved_wav
            voices[voice_name] = v_info
            save_voices(voices)
            return _voice_sample_cache.get(voice_name)
        except Exception as e:
            print(f"[WARN] Fish Audio からのサンプル音声復元失敗 ({voice_name}): {e}", flush=True)
    return None

app = Flask(__name__)

_fish_client: FishAudio | None = None
_fish_lock = threading.Lock()
_gemini_client = None
_gemini_client_key: str | None = None
_gemini_lock = threading.Lock()


def get_fish_client() -> FishAudio:
    """FishAudio クライアントを取得"""
    global _fish_client
    with _fish_lock:
        if _fish_client is None:
            _fish_client = FishAudio()
        return _fish_client


def get_gemini_api_key() -> str | None:
    # 実行時に環境変数を再読み込み（.env および env の両方の変更を反映できるように）
    env_dot = BASE_DIR / ".env"
    env_plain = BASE_DIR / "env"
    if env_dot.exists() and env_plain.exists():
        # 新しく編集された方を優先して後から読み込む
        if env_plain.stat().st_mtime >= env_dot.stat().st_mtime:
            load_dotenv(env_dot, override=True)
            load_dotenv(env_plain, override=True)
        else:
            load_dotenv(env_plain, override=True)
            load_dotenv(env_dot, override=True)
    elif env_plain.exists():
        load_dotenv(env_plain, override=True)
    else:
        load_dotenv(env_dot, override=True)
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    return key if key else None


def get_gemini_client(api_key: str, force_vertexai: bool = False):
    """Gemini クライアントをシングルトンとして再利用（毎回のTLSハンドシェイク遅延を削減）"""
    global _gemini_client, _gemini_client_key
    cache_tag = f"{api_key}|v={force_vertexai}"
    with _gemini_lock:
        if _gemini_client is None or _gemini_client_key != cache_tag:
            from google import genai
            if force_vertexai:
                _gemini_client = genai.Client(vertexai=True, api_key=api_key)
            else:
                _gemini_client = genai.Client(api_key=api_key)
            _gemini_client_key = cache_tag
        return _gemini_client


def load_persona_text(person_id: str = "taku") -> str:
    p_data = get_persona(person_id)
    if p_data and p_data.get("content"):
        return p_data["content"]
    if PERSONA_FILE.exists():
        return PERSONA_FILE.read_text(encoding="utf-8")
    return (
        "あなたは親しい友人です。明るく親身に、自然なタメ口で短く（2〜3文で）話してください。\n"
        "音声合成で読み上げるため、絵文字やマークダウン記号は絶対に使わないでください。"
    )


def save_persona_text(text: str, person_id: str = "taku") -> None:
    pm_save_persona_text(person_id, text)


VALID_EMOTIONS = {"smile", "laugh", "surprise", "think", "nod", "neutral"}
_EMOTION_TAG_RE = re.compile(r"\[(smile|laugh|surprise|think|nod|neutral)\]", re.IGNORECASE)


def clean_tts_text(text: str) -> str:
    """TTSで変な読み上げ（アスタリスクや感情タグなど）にならないようクリーンアップ"""
    # 感情タグの除去
    t = _EMOTION_TAG_RE.sub("", text)
    # マークダウン記号やコードブロックの除去
    t = re.sub(r"```[\s\S]*?```", "", t)
    t = re.sub(r"[*#_`~>\[\]]", "", t)
    # 絵文字等のサロゲートペアや特殊文字を簡易除去
    t = re.sub(r"[\U00010000-\U0010ffff]", "", t)
    # 連続する空白・改行を整理
    t = re.sub(r"\n+", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def error(message: str, status: int):
    return jsonify(error=message), status


# ---------- ルーティング ----------

@app.get("/")
def index():
    return send_from_directory(WEB_DIR, "index.html")


@app.get("/api/config")
def api_config():
    gemini_key = get_gemini_api_key()
    fish_key = os.environ.get("FISH_API_KEY", "").strip()
    return jsonify(
        has_gemini_key=bool(gemini_key),
        has_fish_key=bool(fish_key),
        model=DEFAULT_MODEL,
        max_length=MAX_TEXT_LENGTH,
    )


@app.get("/api/voices")
def api_voices():
    voices = load_voices()
    res_list = []
    for name, v in voices.items():
        avatar_name = v.get("avatar", "")
        idle_url = get_idle_video_url_for_source(avatar_name, trigger_if_missing=False) if avatar_name else None
        res_list.append({
            "name": name,
            "id": v.get("id"),
            "source": v.get("source", "-"),
            "created_at": v.get("created_at", "-"),
            "avatar": avatar_name,
            "avatar_url": f"/avatars/{avatar_name}" if avatar_name and (AVATARS_DIR / avatar_name).exists() else None,
            "idle_video_url": idle_url,
        })
    return jsonify(
        voices=res_list,
        model=DEFAULT_MODEL,
        max_length=MAX_TEXT_LENGTH,
    )


def _resolve_uploaded_or_selected_avatar() -> str:
    """フォームまたはJSONからアバター画像ファイル名を解決（アップロード時は保存も行う）"""
    if "avatar_file" in request.files:
        f = request.files["avatar_file"]
        if f and f.filename:
            ext = Path(f.filename).suffix.lower()
            if ext not in {".png", ".jpg", ".jpeg", ".webp", ".mp4"}:
                raise ValueError("アバター画像の対応形式は png / jpg / jpeg / webp / mp4 です。")
            safe_name = re.sub(r'[\\/:*?"<>|]', "_", Path(f.filename).name)
            save_path = AVATARS_DIR / safe_name
            f.save(str(save_path))
            return safe_name
    avatar_name = (request.form.get("avatar") or "").strip()
    if avatar_name and (AVATARS_DIR / avatar_name).exists():
        return avatar_name
    return ""


def _trigger_idle_generation_for_avatar(avatar_name: str) -> str | None:
    """指定アバターの待機映像が未生成ならバックグラウンドで生成を開始し、既存ならURLを返す"""
    if not avatar_name:
        return None
    src_path = AVATARS_DIR / avatar_name
    if not src_path.exists():
        return None
    return get_idle_video_url_for_source(avatar_name, trigger_if_missing=True)


@app.post("/api/voices")
def api_create_voice():
    """新しい声の追加（ID直接指定、または音声ファイルアップロードでのクローン生成）＋紐付け画像の待機映像生成"""
    voices = load_voices()

    # 1. multipart/form-data（音声ファイルアップロードでクローン、または画像付きID登録）
    if request.content_type and "multipart/form-data" in request.content_type:
        name = request.form.get("name", "").strip()
        if not name:
            return error("声の名前を入力してください。", 400)
        if name in voices:
            return error(f"声の名前 '{name}' は既に使用されています。", 400)

        try:
            avatar_name = _resolve_uploaded_or_selected_avatar()
        except ValueError as ve:
            return error(str(ve), 400)

        # タブ1: 音声ファイルからクローン作成
        if "audio" in request.files and request.files["audio"].filename:
            audio_file = request.files["audio"]
            ref_text = request.form.get("ref_text", "").strip()
            audio_bytes = audio_file.read()
            if not audio_bytes:
                return error("音声ファイルが空です。", 400)

            try:
                sample_wav_name = _save_voice_sample_wav(
                    name,
                    audio_bytes,
                    Path(audio_file.filename).suffix.lower() or ".mp3",
                )
            except Exception as se:
                print(f"[WARN] Gemini用サンプルWAV保存失敗: {se}", flush=True)
                sample_wav_name = ""

            voice_id = f"gemini_local:{sample_wav_name}" if sample_wav_name else ""
            try:
                fish_client = get_fish_client()
                voice_obj = fish_client.voices.create(
                    title=name,
                    voices=[audio_bytes],
                    texts=[ref_text] if ref_text else None,
                    visibility="private",
                    enhance_audio_quality=True,
                )
                voice_id = voice_obj.id
            except Exception as e:
                if not sample_wav_name:
                    return error(f"音声クローン作成に失敗しました: {str(e)}", 502)
                print(f"[WARN] Fish Audio 登録スキップ (Gemini TTS用ローカルWAVで登録): {e}", flush=True)

            voices[name] = {
                "id": voice_id,
                "source": audio_file.filename,
                "sample_wav": sample_wav_name,
                "created_at": datetime.now().isoformat(timespec="seconds"),
                "avatar": avatar_name,
            }
            save_voices(voices)
            idle_url = _trigger_idle_generation_for_avatar(avatar_name)
            return jsonify(
                status="ok",
                name=name,
                id=voice_id,
                avatar=avatar_name,
                idle_video_url=idle_url,
            )

        # タブ2: モデルID直接登録（multipart）
        voice_id = request.form.get("id", "").strip()
        if not voice_id:
            return error("音声ファイルまたは Fish Audio Reference ID を入力してください。", 400)

        voices[name] = {
            "id": voice_id,
            "source": "manual_id",
            "created_at": datetime.now().isoformat(timespec="seconds"),
            "avatar": avatar_name,
        }
        save_voices(voices)
        idle_url = _trigger_idle_generation_for_avatar(avatar_name)
        return jsonify(
            status="ok",
            name=name,
            id=voice_id,
            avatar=avatar_name,
            idle_video_url=idle_url,
        )

    # 2. JSON で Reference ID 直接登録の場合
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    voice_id = str(data.get("id", "")).strip()
    avatar_name = str(data.get("avatar", "")).strip()
    if avatar_name and not (AVATARS_DIR / avatar_name).exists():
        avatar_name = ""

    if not name:
        return error("声の名前を入力してください。", 400)
    if not voice_id:
        return error("Fish Audio の Reference ID (モデルID) を入力してください。", 400)
    if name in voices:
        return error(f"声の名前 '{name}' は既に使用されています。", 400)

    voices[name] = {
        "id": voice_id,
        "source": "manual_id",
        "created_at": datetime.now().isoformat(timespec="seconds"),
        "avatar": avatar_name,
    }
    save_voices(voices)
    idle_url = _trigger_idle_generation_for_avatar(avatar_name)
    return jsonify(
        status="ok",
        name=name,
        id=voice_id,
        avatar=avatar_name,
        idle_video_url=idle_url,
    )


@app.post("/api/voices/<name>/avatar")
def api_bind_voice_avatar(name):
    """既存の声にアバター画像を紐付け、待機映像を生成する"""
    voices = load_voices()
    if name not in voices:
        return error(f"声 '{name}' は見つかりません。", 404)

    if request.content_type and "multipart/form-data" in request.content_type:
        try:
            avatar_name = _resolve_uploaded_or_selected_avatar()
        except ValueError as ve:
            return error(str(ve), 400)
    else:
        data = request.get_json(silent=True) or {}
        avatar_name = str(data.get("avatar", "")).strip()
        if avatar_name and not (AVATARS_DIR / avatar_name).exists():
            return error("指定されたアバター画像が見つかりません。", 404)

    voices[name]["avatar"] = avatar_name
    save_voices(voices)
    idle_url = _trigger_idle_generation_for_avatar(avatar_name)
    return jsonify(
        status="ok",
        name=name,
        avatar=avatar_name,
        idle_video_url=idle_url,
    )


@app.post("/api/wizard/create")
def api_wizard_create():
    """写真撮影・音声録音・人格アンケートから分身AIを一気通貫で作成する"""
    name = (request.form.get("name") or "").strip()
    if not name:
        return error("お名前を入力してください。", 400)

    nickname = (request.form.get("nickname") or "").strip() or name
    first_person = (request.form.get("first_person") or "私").strip()
    tone = (request.form.get("tone") or "フレンドリーなタメ口").strip()
    personality = (request.form.get("personality") or "").strip()
    favorites = (request.form.get("favorites") or "").strip()
    catchphrase = (request.form.get("catchphrase") or "").strip()
    holiday = (request.form.get("holiday") or "").strip()
    ref_text = (request.form.get("ref_text") or "").strip()

    ts = int(time.time())
    person_id = f"user_{ts}"
    voice_name = f"{person_id}_voice"

    # 1. 顔写真の保存
    avatar_filename = ""
    if "photo" in request.files and request.files["photo"].filename:
        pf = request.files["photo"]
        ext = Path(pf.filename).suffix.lower() or ".png"
        if ext not in {".png", ".jpg", ".jpeg", ".webp"}:
            ext = ".png"
        avatar_filename = f"face_{ts}{ext}"
        pf.save(str(AVATARS_DIR / avatar_filename))
    else:
        sel = (request.form.get("avatar") or "").strip()
        if sel and (AVATARS_DIR / sel).exists():
            avatar_filename = sel

    if not avatar_filename:
        return error("顔写真を撮影するか、画像を選択してください。", 400)

    # 2. 録音音声をWAVへ正規化して Fish Audio で音声クローン作成
    if "audio" not in request.files or not request.files["audio"].filename:
        return error("音声を録音（またはファイル選択）してください。", 400)

    audio_file = request.files["audio"]
    raw_audio = audio_file.read()
    if not raw_audio or len(raw_audio) < 1000:
        return error("録音データが短すぎるか空です。もう一度録音してください。", 400)

    raw_ext = Path(audio_file.filename).suffix.lower() or ".webm"
    try:
        sample_wav_name = _save_voice_sample_wav(voice_name, raw_audio, raw_ext)
        wav_bytes = (VOICE_SAMPLES_DIR / sample_wav_name).read_bytes()
    except Exception as e:
        return error(f"録音音声の変換に失敗しました: {e}", 400)

    voice_id = f"gemini_local:{sample_wav_name}"
    try:
        fish_client = get_fish_client()
        voice_obj = fish_client.voices.create(
            title=f"{name}_{ts}",
            voices=[wav_bytes],
            texts=[ref_text] if ref_text else None,
            visibility="private",
            enhance_audio_quality=True,
        )
        voice_id = voice_obj.id
    except Exception as e:
        print(f"[WARN] ウィザード Fish Audio 登録スキップ (Gemini TTS用ローカルWAVで続行): {e}", flush=True)

    voices = load_voices()
    voices[voice_name] = {
        "id": voice_id,
        "source": f"wizard_{ts}.wav",
        "sample_wav": sample_wav_name,
        "created_at": datetime.now().isoformat(timespec="seconds"),
        "avatar": avatar_filename,
    }
    save_voices(voices)

    # 3. アンケート内容から人格プロンプトを生成してペルソナ登録
    persona_lines = [
        f"あなたは「{name}」（呼び名：{nickname}）本人として会話してください。",
        "",
        "## 基本プロフィール・口調",
        f"- 一人称: 「{first_person}」",
        f"- 話し方・口調: {tone}",
    ]
    if personality:
        persona_lines.append(f"- 性格・特徴: {personality}")
    if favorites:
        persona_lines.append(f"- 好きなこと・趣味・食べ物: {favorites}")
    if catchphrase:
        persona_lines.append(f"- よく使う口癖・語尾: {catchphrase}")
    if holiday:
        persona_lines.append(f"- 休日の過ごし方・マイブーム: {holiday}")
    persona_lines.extend([
        "",
        "## 会話のルール",
        "- AIやアシスタントとしてではなく、必ず本人になりきって自然な日本語で返答してください。",
        "- 相手の話に共感したり、自分の好みやエピソードを自然に交えて短くテンポよく返してください。",
    ])
    initial_content = "\n".join(persona_lines)

    try:
        persona = create_persona(
            person_id=person_id,
            name=name,
            nickname=nickname,
            attribute=f"口調: {tone}",
            personality=personality,
            favorites=favorites,
            first_person=first_person,
            voice_name=voice_name,
            initial_content=initial_content,
        )
    except Exception as pe:
        return error(f"人格の作成に失敗しました: {pe}", 500)

    # 4. アバター状態の更新＆3パターンの待機映像をバックグラウンド生成
    st = update_avatar_state(source_filename=avatar_filename, persona_name=name)
    _trigger_idle_generation_for_avatar(avatar_filename)
    idle_urls = get_idle_video_urls_for_source(avatar_filename, trigger_if_missing=False)
    st["idle_video_url"] = idle_urls[0] if idle_urls else None
    st["idle_video_urls"] = idle_urls

    return jsonify(
        status="ok",
        persona=persona,
        voice_name=voice_name,
        avatar=avatar_filename,
        state=st,
    )


@app.delete("/api/voices/<name>")
def api_delete_voice(name):
    """登録されている声を削除"""
    voices = load_voices()
    if name not in voices:
        return error(f"声 '{name}' は見つかりません。", 404)
    del voices[name]
    save_voices(voices)
    return jsonify(status="ok", deleted=name)


@app.post("/api/voices/test")
def api_test_voice():
    """指定した声でテスト音声を生成・再生"""
    data = request.get_json(silent=True) or {}
    voice = str(data.get("voice", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()
    test_text = str(data.get("text", "")).strip() or "こんにちは。これはクローン音声のテスト発声です。"
    if not voice:
        return error("声を選択してください。", 400)

    try:
        audio = synthesize_speech_segment(test_text, voice, tts_provider=tts_provider)
        mime = "audio/wav" if audio[:4] == b"RIFF" else "audio/mpeg"
        return Response(audio, mimetype=mime, headers={"Cache-Control": "no-store"})
    except Exception as e:
        return error(f"試聴音声の生成に失敗しました: {str(e)}", 502)


@app.get("/api/persona")
def api_get_persona():
    return jsonify(prompt=load_persona_text())


@app.post("/api/persona")
def api_save_persona():
    data = request.get_json(silent=True) or {}
    prompt = data.get("prompt", "").strip()
    if not prompt:
        return error("人格プロンプトが空です。", 400)
    save_persona_text(prompt)
    return jsonify(status="ok")


@app.post("/api/stt")
def api_stt():
    """音声ファイルをGemini（またはローカルWindows音声認識）で日本語文字起こしする"""
    if "audio" not in request.files:
        return error("音声ファイルがありません。", 400)
    audio_file = request.files["audio"]
    audio_bytes = audio_file.read()
    if not audio_bytes:
        return error("音声データが空です。", 400)

    mime_type = (audio_file.mimetype or "audio/webm").split(";")[0].strip()
    if mime_type == "video/webm":
        mime_type = "audio/webm"

    gemini_key = get_gemini_api_key()
    if gemini_key:
        try:
            from google.genai import types
            gemini_client = get_gemini_client(gemini_key)
            candidate_models = ["gemini-3.5-flash-lite", "gemini-flash-latest"]
            for model_name in candidate_models:
                try:
                    resp = gemini_client.models.generate_content(
                        model=model_name,
                        contents=[
                            types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                            types.Part.from_text(
                                text="この音声の内容を日本語で正確に文字起こししてください。無音や聞き取れない場合は空文字を返してください。文字起こし結果のテキストのみを出力し、説明や前置きは一切書かないでください。"
                            ),
                        ],
                    )
                    text = (resp.text or "").strip()
                    return jsonify(status="ok", text=text)
                except Exception:
                    continue
        except Exception:
            pass

    # オフライン・ローカル音声認識フォールバック (Windows SpeechRecognitionEngine ja-JP)
    tmp_in = VOICE_SAMPLES_DIR / f"stt_in_{int(time.time() * 1000)}.webm"
    tmp_wav = VOICE_SAMPLES_DIR / f"stt_wav_{int(time.time() * 1000)}.wav"
    try:
        import subprocess
        import imageio_ffmpeg
        from local_tts_engine import transcribe_audio_local_sapi
        tmp_in.write_bytes(audio_bytes)
        ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
        subprocess.run(
            [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(tmp_in), "-ar", "16000", "-ac", "1", "-acodec", "pcm_s16le", str(tmp_wav)],
            check=True,
        )
        text = transcribe_audio_local_sapi(tmp_wav)
        return jsonify(status="ok", text=text)
    except Exception as e:
        return error(f"ローカル音声認識に失敗しました: {e}", 500)
    finally:
        for p in (tmp_in, tmp_wav):
            if p.exists():
                try:
                    p.unlink()
                except Exception:
                    pass


@app.post("/api/tts")
def api_tts():
    """テキストを直接読み上げ（Fish Audio / Gemini 3.8 TTS 選択対応）"""
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()
    voice = str(data.get("voice", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()

    if not text:
        return error("読み上げる文章を入力してください。", 400)
    if len(text) > MAX_TEXT_LENGTH:
        return error(f"文章は {MAX_TEXT_LENGTH} 文字以内にしてください。", 400)
    if not voice:
        return error("声を選択してください。", 400)

    speed = data.get("speed")
    if speed is not None:
        try:
            speed = float(speed)
        except (TypeError, ValueError):
            return error("速さの値が不正です。", 400)
        if not SPEED_RANGE[0] <= speed <= SPEED_RANGE[1]:
            return error(f"速さは {SPEED_RANGE[0]}〜{SPEED_RANGE[1]} の範囲で指定してください。", 400)

    try:
        audio = synthesize_speech_segment(text, voice, speed=speed, tts_provider=tts_provider)
    except AuthenticationError:
        return error("APIキーが無効です。.env の FISH_API_KEY を確認してください。", 401)
    except RateLimitError:
        return error("同時リクエスト上限です。少し待ってから再実行してください。", 429)
    except NotFoundError:
        return error("指定した声が見つかりません。", 404)
    except Exception as e:
        return error(f"音声合成エラー: {e}", 502)

    mime = "audio/wav" if audio[:4] == b"RIFF" else "audio/mpeg"
    return Response(audio, mimetype=mime, headers={"Cache-Control": "no-store"})


def _resolve_gemini_registered_voice_key(gemini_client, voice_name: str, sample_bytes: bytes) -> str | None:
    """Gemini Voices API (client.voices.create) でクローン音声キーの取得を試行し、成功時はキャッシュして返す"""
    if voice_name in _gemini_voice_key_cache:
        val = _gemini_voice_key_cache[voice_name]
        return val if val else None

    voices = load_voices()
    v_info = voices.get(voice_name) or {}
    saved_key = v_info.get("gemini_voice_key", "")
    if saved_key:
        _gemini_voice_key_cache[voice_name] = saved_key
        return saved_key

    try:
        b64_wav = base64.b64encode(sample_bytes).decode("ascii")
        created = gemini_client.voices.create(
            store=False,
            voice={
                "model": "gemini-3.8-flash-tts",
                "type": "replicated",
                "language_code": "ja-JP",
                "replicated": {
                    "source_audio": {"data": b64_wav, "mime_type": "audio/wav"},
                    "consent_audio": {"data": b64_wav, "mime_type": "audio/wav"},
                },
            },
        )
        v_key = getattr(created, "key", None) or getattr(created, "id", None)
        if v_key:
            _gemini_voice_key_cache[voice_name] = v_key
            v_info["gemini_voice_key"] = v_key
            voices[voice_name] = v_info
            save_voices(voices)
            print(f"[INFO] Gemini Voices API クローンキー取得成功 ({voice_name}): {v_key[:18]}...", flush=True)
            return v_key
    except Exception as e:
        print(f"[DEBUG] Gemini Voices API 直接登録スキップ ({voice_name} -> ReplicatedVoiceConfigを使用): {e}", flush=True)
        _gemini_voice_key_cache[voice_name] = ""
    return None


def _synthesize_gemini_tts(text: str, voice: str, tts_provider: str = "gemini-flash") -> bytes:
    """Gemini 3.8 Flash TTS (Voices API / ReplicatedVoiceConfig + consent_audio + ja-JP) で初期音声混入を防いで音声クローン合成"""
    gemini_key = get_gemini_api_key()
    if not gemini_key:
        raise ValueError("GEMINI_API_KEY が設定されていません。")
    from google.genai import types
    gemini_client = get_gemini_client(gemini_key)
    sample_bytes = get_voice_sample_wav_bytes(voice)

    if sample_bytes:
        reg_key = _resolve_gemini_registered_voice_key(gemini_client, voice, sample_bytes)
        if reg_key:
            voice_cfg = types.VoiceConfig(voice=reg_key)
        else:
            # consent_audio も同時指定することでデフォルト女性声(232Hz等)へのフォールバックを防止
            voice_cfg = types.VoiceConfig(
                replicated_voice_config=types.ReplicatedVoiceConfig(
                    voice_sample_audio=sample_bytes,
                    consent_audio=sample_bytes,
                    mime_type="audio/wav",
                )
            )
    else:
        voice_cfg = types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Puck")
        )

    # 声質維持精度の高い gemini-3.8-flash-tts を優先し、文ごとに別モデルへ切り替わって初期音声が混ざるのを防止
    primary = "gemini-3.8-flash-lite-tts" if tts_provider == "gemini-lite" else "gemini-3.8-flash-tts"
    fallback = "gemini-3.8-flash-tts" if primary == "gemini-3.8-flash-lite-tts" else "gemini-3.8-flash-lite-tts"
    last_err = None
    for model_name in (primary, fallback):
        try:
            resp = gemini_client.models.generate_content(
                model=model_name,
                contents=text,
                config=types.GenerateContentConfig(
                    temperature=0.35,
                    response_modalities=["AUDIO"],
                    speech_config=types.SpeechConfig(
                        language_code="ja-JP",
                        voice_config=voice_cfg,
                    ),
                ),
            )
            for cand in (resp.candidates or []):
                for part in (cand.content.parts if cand.content else []):
                    if part.inline_data and part.inline_data.data:
                        return part.inline_data.data
        except Exception as e:
            last_err = e
            continue
    raise RuntimeError(f"Gemini TTS 合成失敗: {last_err}")


def synthesize_speech_segment(
    text: str,
    voice: str,
    speed: float | None = None,
    tts_provider: str = "fish",
) -> bytes:
    if tts_provider == "local":
        from local_tts_engine import synthesize_local_cloned_tts
        sample_b = get_voice_sample_wav_bytes(voice)
        return synthesize_local_cloned_tts(text, voice, sample_wav_bytes=sample_b, speed=speed)

    if tts_provider and tts_provider.startswith("gemini"):
        return _synthesize_gemini_tts(text, voice, tts_provider=tts_provider)

    ref_id = resolve_voice_id(voice)
    if ref_id.startswith("gemini_local:"):
        return _synthesize_gemini_tts(text, voice, tts_provider="gemini-lite")

    fish_client = get_fish_client()
    audio = fish_client.tts.convert(
        text=text,
        reference_id=ref_id,
        speed=speed,
        config=TTSConfig(format="mp3", latency="balanced"),
        model=DEFAULT_MODEL,
    )
    if not isinstance(audio, bytes):
        audio = b"".join(audio)
    return audio


OLLAMA_BASE_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
DEFAULT_OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma3:12b")


def _ensure_ollama_running() -> bool:
    """Ollama サーバーが未起動ならバックグラウンドで起動する"""
    try:
        r = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=1.5)
        if r.status_code == 200:
            return True
    except Exception:
        pass
    ollama_exe = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "Ollama" / "ollama.exe"
    if ollama_exe.exists():
        try:
            import subprocess
            subprocess.Popen(
                [str(ollama_exe), "serve"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000),
            )
            time.sleep(1.5)
            return True
        except Exception as e:
            print(f"[WARN] Ollama 自動起動失敗: {e}", flush=True)
    return False


@app.get("/api/llm/status")
def api_llm_status():
    """ローカルLLM (Ollama) の稼働状態と利用可能モデル一覧を返す"""
    _ensure_ollama_running()
    try:
        resp = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=2.0)
        if resp.status_code == 200:
            data = resp.json()
            models = [m.get("name") for m in data.get("models", []) if m.get("name")]
            return jsonify(
                ollama_running=True,
                ollama_url=OLLAMA_BASE_URL,
                models=models,
                default_local_model=DEFAULT_OLLAMA_MODEL if DEFAULT_OLLAMA_MODEL in models else (models[0] if models else DEFAULT_OLLAMA_MODEL),
            )
    except Exception:
        pass
    return jsonify(
        ollama_running=False,
        ollama_url=OLLAMA_BASE_URL,
        models=[],
        default_local_model=DEFAULT_OLLAMA_MODEL,
    )


def _iter_ollama_text_chunks(system_prompt: str, history: list, message: str, model_name: str):
    """Ollama /api/chat からテキストチャンクをストリーミング取得する"""
    import json
    messages = [{"role": "system", "content": system_prompt}]
    for h in history[-6:]:
        role = "user" if h.get("role") == "user" else "assistant"
        text_val = str(h.get("text", "")).strip()
        if text_val:
            messages.append({"role": role, "content": text_val})
    messages.append({"role": "user", "content": message})

    payload = {
        "model": model_name or DEFAULT_OLLAMA_MODEL,
        "messages": messages,
        "stream": True,
        "keep_alive": "30m",
        "options": {
            "temperature": 0.7,
            "num_predict": 80,
            "num_ctx": 1536,
        },
    }
    with httpx.Client(timeout=httpx.Timeout(90.0, connect=3.0)) as client:
        with client.stream("POST", f"{OLLAMA_BASE_URL}/api/chat", json=payload) as resp:
            if resp.status_code != 200:
                body = resp.read().decode("utf-8", errors="ignore")
                raise RuntimeError(f"Ollama HTTP {resp.status_code}: {body[:200]}")
            for line in resp.iter_lines():
                if not line:
                    continue
                obj = json.loads(line)
                if obj.get("error"):
                    raise RuntimeError(f"Ollama error: {obj['error']}")
                msg = obj.get("message") or {}
                content = msg.get("content") or ""
                if content:
                    yield content
                if obj.get("done"):
                    break


_LEADING_FILLER_RE = re.compile(
    r"^\s*(?:"
    # 単独でも確実にフィラーと分かる日本語表現（直後に句読点がなくても除去）
    r"(?:えー+っ?と(?:ね)?|えっとね|えっと|えーと|ええと|うー+んと?|うんうん|なるほど|そっか|そうか|へー+|へえ|ふー+ん|あのー+|あのね)[、,。．.！!？?…・\s〜ー～]*"
    r"|"
    # 短く一般語と被り得る表現は直後に区切り記号がある場合のみ除去
    r"(?:あー+|あっ|ああ|おー+|おっ|おお|えー+|えっ|んー+|うん|まあ|まぁ|そうね|そうだね|そうだな|ふむ|あの)[、,。．.！!？?…・\s〜ー～]+"
    r"|"
    # 英語フィラー
    r"(?:hmm+|um+|uh+|ah+|oh+|well|yeah|okay|ok)(?:[,\.!\?…\s]+)"
    r")",
    re.IGNORECASE,
)


def _strip_leading_filler(text: str) -> str:
    """
    即時相槌を再生済みのターンで、LLMが冒頭に重複出力したフィラー・相槌を除去する。
    除去後に本文がほぼ残らない場合は安全のため元テキストを返す。
    """
    if not text:
        return text
    cur = text.lstrip()
    for _ in range(3):
        m = _LEADING_FILLER_RE.match(cur)
        if not m:
            break
        nxt = cur[m.end():].lstrip()
        if len(nxt) < 2:
            break
        cur = nxt
    return cur


@app.post("/api/chat/stream")
def api_chat_stream():
    """Gemini または ローカルLLM (Ollama) の回答テキストと Fish Audio / Gemini TTS 音声合成を文単位でストリーミングするSSEエンドポイント"""
    data = request.get_json(silent=True) or {}
    llm_provider = str(data.get("llm_provider", "gemini")).strip().lower()
    llm_model = str(data.get("llm_model", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()

    gemini_key = get_gemini_api_key()
    if (llm_provider != "ollama" or tts_provider.startswith("gemini")) and not gemini_key:
        return error(
            "Gemini API キーが設定されていません。.env ファイルの GEMINI_API_KEY にキーを記載してください。",
            400,
        )

    message = str(data.get("message", "")).strip()
    voice = str(data.get("voice", "")).strip()
    history = data.get("history", [])
    custom_persona = data.get("persona")
    enable_tts = bool(data.get("enable_tts", False))
    avatar_mode = bool(data.get("avatar_mode", True))
    spoken_filler = str(data.get("spoken_filler", "")).strip()

    if not message:
        return error("メッセージを入力してください。", 400)
    if not voice:
        return error("声を選択してください。", 400)

    speed = data.get("speed")
    if speed is not None:
        try:
            speed = float(speed)
        except (TypeError, ValueError):
            speed = None

    t_start = time.time()
    person_id = str(data.get("person_id", "taku")).strip()
    system_prompt = custom_persona if custom_persona else load_persona_text(person_id)

    def generate_sse():
        import json
        from google.genai import types

        t_first_audio = None
        full_reply_chunks = []
        sentence_buffer = ""
        delimiters = set("。！？!?\n")
        soft_delimiters = set("、,")
        segment_index = 0
        total_tts_time = 0.0

        try:
            if spoken_filler:
                speed_instruction = (
                    f"{system_prompt}\n\n"
                    "【最重要ルール】\n"
                    "1. 返答の先頭に必ず感情タグを1つだけ付けてください（[smile] / [laugh] / [surprise] / [think] / [nod] / [neutral] のいずれか）。\n"
                    "2. タグの直後に、音声合成と映像生成を高速化するため、必ず1文（35文字以内）のテンポの良い短文で自然な日本語のみで返答してください（英語・絵文字は使わないこと）。\n"
                    "3. 重要：あなたはすでに相槌を言い終えた直後です。冒頭に感嘆詞・相槌・フィラーは一切つけず、いきなり本題の言葉から話し始めてください。\n"
                    "例: [smile]今日はすごくいい天気だね！"
                )
            else:
                speed_instruction = (
                    f"{system_prompt}\n\n"
                    "【最重要ルール】\n"
                    "1. 返答の先頭に必ず感情タグを1つだけ付けてください（[smile] / [laugh] / [surprise] / [think] / [nod] / [neutral] のいずれか）。\n"
                    "2. タグの直後に、音声合成と映像生成を高速化するため、必ず1文（35文字以内）のテンポの良い短文で自然な日本語のみで返答してください（英語・絵文字は使わないこと）。\n"
                    "例: [smile]おっ、こんにちは！今日も元気にしてた？"
                )
            t_gemini_start = time.time()
            provider_label = "gemini"

            if llm_provider == "ollama":
                used_model = llm_model or DEFAULT_OLLAMA_MODEL
                provider_label = f"ollama:{used_model}"
                text_chunk_iter = _iter_ollama_text_chunks(speed_instruction, history, message, used_model)
            else:
                contents = []
                for h in history[-6:]:
                    role = "user" if h.get("role") == "user" else "model"
                    text_val = str(h.get("text", "")).strip()
                    if text_val:
                        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=text_val)]))

                contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

                # 最新モデル gemini-3.5-flash-lite / gemini-flash-latest を使用
                candidate_models = ["gemini-3.5-flash-lite", "gemini-flash-latest"]

                stream_iter = None
                first_chunk = None
                last_err_msg = ""

                vertex_modes = [False, True] if gemini_key.startswith("AQ.") else [False]
                for try_vertex in vertex_modes:
                    gemini_client = get_gemini_client(gemini_key, force_vertexai=try_vertex)
                    for model_name in candidate_models:
                        try:
                            s_resp = gemini_client.models.generate_content_stream(
                                model=model_name,
                                contents=contents,
                                config=types.GenerateContentConfig(
                                    system_instruction=speed_instruction,
                                    temperature=0.7,
                                    max_output_tokens=60,
                                ),
                            )
                            s_iter = iter(s_resp)
                            first_chunk = next(s_iter)
                            stream_iter = s_iter
                            provider_label = f"gemini:{model_name}"
                            break
                        except Exception as m_err:
                            last_err_msg = str(m_err)
                            print(f"[DEBUG] モデル {model_name} (vertexai={try_vertex}) 呼び出し失敗: {m_err}", flush=True)
                            continue
                    if first_chunk is not None or stream_iter is not None:
                        break

                if first_chunk is None and stream_iter is None:
                    detail = f" ({last_err_msg[:180]})" if last_err_msg else ""
                    yield f"data: {json.dumps({'type': 'error', 'message': f'Gemini API からの応答を取得できませんでした{detail}'}, ensure_ascii=False)}\n\n"
                    return

                import itertools
                text_chunk_iter = (
                    (c.text or "") for c in itertools.chain([first_chunk], stream_iter)
                )

            t_gemini_first = None
            raw_audio_segments: list[bytes] = []
            avatar_task_ids: list[str] = []

            p_obj = get_persona(person_id) or {}
            p_name_str = p_obj.get("name", "市川 拓")
            v_obj = load_voices().get(voice, {})
            v_avatar = v_obj.get("avatar", "") if isinstance(v_obj, dict) else ""
            if v_avatar and not (AVATARS_DIR / v_avatar).exists():
                v_avatar = ""

            detected_emotion = "neutral"

            def process_sentence(sentence_text: str):
                nonlocal segment_index, total_tts_time, t_first_audio
                clean_s = clean_tts_text(sentence_text)
                if not clean_s or len(clean_s.strip()) < 1:
                    return None

                if enable_tts:
                    t_tts_s = time.time()
                    try:
                        audio_bytes = synthesize_speech_segment(clean_s, voice, speed, tts_provider=tts_provider)
                        tts_elapsed = time.time() - t_tts_s
                        total_tts_time += tts_elapsed
                        raw_audio_segments.append(audio_bytes)
                        b64 = base64.b64encode(audio_bytes).decode("ascii")
                        audio_mime = "audio/wav" if audio_bytes[:4] == b"RIFF" else "audio/mpeg"
                        now_since_start = round(time.time() - t_start, 2)
                        if t_first_audio is None:
                            t_first_audio = now_since_start

                        seg_task_id = None
                        if avatar_mode:
                            seg_task_id = start_avatar_task_async(
                                [audio_bytes],
                                clean_s,
                                p_name_str,
                                req_source=v_avatar,
                                emotion=detected_emotion,
                            )
                            avatar_task_ids.append(seg_task_id)

                        event_data = {
                            "type": "audio_segment",
                            "index": segment_index,
                            "text": clean_s,
                            "emotion": detected_emotion,
                            "audio_base64": b64,
                            "audio_mime": audio_mime,
                            "latency_sec": now_since_start,
                            "avatar_task_id": seg_task_id,
                        }
                        segment_index += 1
                        return f"data: {json.dumps(event_data, ensure_ascii=False)}\n\n"
                    except Exception as tts_err:
                        print(f"[DEBUG] セグメントTTS失敗: {tts_err}", flush=True)
                        return None
                return None

            # Gemini TTS や ローカルTTS では、「あはは。」などの極端に短い文単位で分割すると
            # ゼロショット参照音声のコンテキストが切れて初期設定のような別声質が混入するため、
            # 1回の返答（短文）は分割せず一括で合成して声質を100%統一する
            use_coherent_single_shot = tts_provider.startswith("gemini") or tts_provider == "local"
            min_split_len = 85 if use_coherent_single_shot else (8 if avatar_mode else 12)
            min_soft_split_len = 85 if use_coherent_single_shot else (12 if avatar_mode else 18)
            emotion_parsed = False
            leading_buf = ""
            filler_prefix_checked = not bool(spoken_filler)
            filler_prefix_buf = ""

            for chunk_text in text_chunk_iter:
                if not chunk_text:
                    continue

                if t_gemini_first is None:
                    t_gemini_first = round(time.time() - t_gemini_start, 2)

                if not emotion_parsed:
                    leading_buf += chunk_text
                    stripped_lead = leading_buf.lstrip()
                    if not stripped_lead:
                        continue
                    if stripped_lead.startswith("["):
                        if "]" in stripped_lead:
                            end_idx = stripped_lead.index("]")
                            cand_tag = stripped_lead[1:end_idx].strip().lower()
                            if cand_tag in VALID_EMOTIONS:
                                detected_emotion = cand_tag
                            chunk_text = stripped_lead[end_idx + 1:].lstrip()
                            emotion_parsed = True
                            yield f"data: {json.dumps({'type': 'emotion', 'emotion': detected_emotion}, ensure_ascii=False)}\n\n"
                        elif len(stripped_lead) > 16:
                            chunk_text = leading_buf
                            emotion_parsed = True
                            yield f"data: {json.dumps({'type': 'emotion', 'emotion': detected_emotion}, ensure_ascii=False)}\n\n"
                        else:
                            continue
                    else:
                        chunk_text = leading_buf
                        emotion_parsed = True
                        yield f"data: {json.dumps({'type': 'emotion', 'emotion': detected_emotion}, ensure_ascii=False)}\n\n"

                if not chunk_text:
                    continue

                chunk_text = _EMOTION_TAG_RE.sub("", chunk_text)
                if not chunk_text:
                    continue

                # 即時相槌を再生済みのターンでは、冒頭十数文字をバッファして重複フィラーを確実にカット
                if not filler_prefix_checked:
                    filler_prefix_buf += chunk_text
                    if len(filler_prefix_buf) < 14:
                        continue
                    chunk_text = _strip_leading_filler(filler_prefix_buf)
                    filler_prefix_buf = ""
                    filler_prefix_checked = True
                    if not chunk_text:
                        continue

                full_reply_chunks.append(chunk_text)
                sentence_buffer += chunk_text

                # テキストチャンクを即時送信（チャット画面に最速で全文表示）
                yield f"data: {json.dumps({'type': 'text_chunk', 'text': chunk_text}, ensure_ascii=False)}\n\n"

                # 1文（または長めの読点区切り）が完成した瞬間に先行TTS＆（アバターモード時は）先行動画生成を起動するパイプライン
                while True:
                    split_idx = -1
                    for i, ch in enumerate(sentence_buffer):
                        if (ch in delimiters and i >= min_split_len) or (
                            ch in soft_delimiters and i >= min_soft_split_len
                        ):
                            split_idx = i + 1
                            break
                    if split_idx != -1:
                        target_sent = sentence_buffer[:split_idx]
                        sentence_buffer = sentence_buffer[split_idx:]
                        audio_event = process_sentence(target_sent)
                        if audio_event:
                            yield audio_event
                    else:
                        break

            # 先頭タグ待機バッファに残りがあればフラッシュ
            if not emotion_parsed and leading_buf.strip():
                rem_txt = _EMOTION_TAG_RE.sub("", leading_buf).strip()
                if rem_txt:
                    if spoken_filler:
                        rem_txt = _strip_leading_filler(rem_txt)
                    full_reply_chunks.append(rem_txt)
                    sentence_buffer += rem_txt
                    yield f"data: {json.dumps({'type': 'text_chunk', 'text': rem_txt}, ensure_ascii=False)}\n\n"

            # 重複相槌チェック用の先頭バッファに残り（短文返答）があればフラッシュ
            if not filler_prefix_checked and filler_prefix_buf.strip():
                cleaned_head = _strip_leading_filler(filler_prefix_buf)
                filler_prefix_buf = ""
                filler_prefix_checked = True
                if cleaned_head:
                    full_reply_chunks.append(cleaned_head)
                    sentence_buffer += cleaned_head
                    yield f"data: {json.dumps({'type': 'text_chunk', 'text': cleaned_head}, ensure_ascii=False)}\n\n"

            # 残りのテキスト
            if sentence_buffer.strip():
                audio_event = process_sentence(sentence_buffer)
                if audio_event:
                    yield audio_event

            full_reply = "".join(full_reply_chunks)
            total_sec = round(time.time() - t_start, 2)
            gemini_total = round(time.time() - t_gemini_start, 2)

            print(f"\n[DEBUG] ========================================", flush=True)
            print(f"[DEBUG] [STREAM] LLM       : {provider_label}", flush=True)
            print(f"[DEBUG] [STREAM] メッセージ: \"{message}\"", flush=True)
            print(f"[DEBUG] [STREAM] TTS設定   : {'ON' if enable_tts else 'OFF'}", flush=True)
            print(f"[DEBUG] [LLM初速]          : {t_gemini_first} 秒 (全完了: {gemini_total}秒)", flush=True)
            if enable_tts:
                print(f"[DEBUG] [音声初声]         : {t_first_audio} 秒", flush=True)
                print(f"[DEBUG] [全体完了時間]     : {total_sec} 秒", flush=True)
            else:
                print(f"[DEBUG] [全体完了時間]     : {total_sec} 秒", flush=True)
            print(f"[DEBUG] 返答内容           : \"{full_reply}\"", flush=True)
            print(f"[DEBUG] ========================================\n", flush=True)

            timing_info = {
                "llm_provider": provider_label,
                "gemini_first_sec": t_gemini_first or 0,
                "gemini_total_sec": gemini_total,
                "first_audio_sec": t_first_audio,
                "tts_total_sec": round(total_tts_time, 2),
                "total_sec": total_sec,
                "enable_tts": enable_tts,
            }

            append_perf_log(
                f"[CHAT+TTS] llm={provider_label} total={total_sec:.2f}s "
                f"(llm_first={t_gemini_first or 0:.2f}s, llm_total={gemini_total:.2f}s, "
                f"tts_total={total_tts_time:.2f}s) | msg=\"{message}\" -> reply=\"{full_reply}\""
            )

            # すでに文単位で先行開始済みのタスクがあればそれを使用し、なければここで起動
            avatar_task_id = avatar_task_ids[0] if avatar_task_ids else None
            if avatar_mode and raw_audio_segments and not avatar_task_ids:
                avatar_task_id = start_avatar_task_async(raw_audio_segments, full_reply, p_name_str, req_source=v_avatar, emotion=detected_emotion)
                avatar_task_ids.append(avatar_task_id)

            yield f"data: {json.dumps({'type': 'done', 'reply': full_reply, 'voice': voice, 'emotion': detected_emotion, 'timing': timing_info, 'avatar_task_id': avatar_task_id, 'avatar_task_ids': avatar_task_ids}, ensure_ascii=False)}\n\n"

        except Exception as e:
            print(f"[DEBUG] ストリーミング処理エラー: {e}", flush=True)
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)}, ensure_ascii=False)}\n\n"

    from flask import Response, stream_with_context
    return Response(stream_with_context(generate_sse()), mimetype="text/event-stream")


@app.post("/api/chat")
def api_chat():
    """AI対話（Geminiで返答生成 ＋ オプションでFish Audioで音声合成）"""
    gemini_key = get_gemini_api_key()
    if not gemini_key:
        return error(
            "Gemini API キーが設定されていません。.env ファイルの GEMINI_API_KEY にキーを記載してください。\n"
            "※キーは https://aistudio.google.com/app/apikey から無料で発行できます。",
            400,
        )

    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    voice = str(data.get("voice", "")).strip()
    history = data.get("history", [])  # [{"role": "user"|"model", "text": "..."}]
    custom_persona = data.get("persona")
    enable_tts = bool(data.get("enable_tts", False))  # デフォルトは音声なし（超高速テキスト対話）

    if not message:
        return error("メッセージを入力してください。", 400)
    if not voice:
        return error("声を選択してください。", 400)

    speed = data.get("speed")
    if speed is not None:
        try:
            speed = float(speed)
        except (TypeError, ValueError):
            speed = None

    t_start = time.time()
    person_id = str(data.get("person_id", "taku")).strip()

    # 人格プロンプト
    system_prompt = custom_persona if custom_persona else load_persona_text(person_id)

    # 1. Gemini で回答を生成
    t_gemini_start = time.time()
    try:
        from google.genai import types

        gemini_client = get_gemini_client(gemini_key)

        # チャット履歴をフォーマット
        contents = []
        for h in history[-6:]:  # 直近6往復程度に制限してトークン節約＆コンテキスト保持
            role = "user" if h.get("role") == "user" else "model"
            text_val = str(h.get("text", "")).strip()
            if text_val:
                contents.append(types.Content(role=role, parts=[types.Part.from_text(text=text_val)]))

        # 今回のユーザー発言を追加
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

        # 高速応答のため短文指定を追加
        speed_instruction = f"{system_prompt}\n\n【最重要ルール】音声合成と映像生成を高速化するため、必ず1文（35文字以内）のテンポの良い短文で返答してください。"

        # 最新モデル gemini-3.5-flash-lite / gemini-flash-latest を使用
        candidate_models = ["gemini-3.5-flash-lite", "gemini-flash-latest"]
        response = None
        last_exc = None
        vertex_modes = [False, True] if gemini_key.startswith("AQ.") else [False]
        for try_vertex in vertex_modes:
            gemini_client = get_gemini_client(gemini_key, force_vertexai=try_vertex)
            for model_name in candidate_models:
                try:
                    response = gemini_client.models.generate_content(
                        model=model_name,
                        contents=contents,
                        config=types.GenerateContentConfig(
                            system_instruction=speed_instruction,
                            temperature=0.7,
                            max_output_tokens=60,
                        ),
                    )
                    if response and response.text:
                        break
                except Exception as err:
                    last_exc = err
                    continue
            if response and response.text:
                break

        if not response or not response.text:
            raise last_exc if last_exc else Exception("Geminiからの返答が取得できませんでした")

        reply_raw = response.text or ""
    except Exception as e:
        return error(f"Gemini API エラー: {str(e)}", 502)

    gemini_sec = round(time.time() - t_gemini_start, 2)
    clean_reply = clean_tts_text(reply_raw)
    if not clean_reply:
        clean_reply = "うまく答えられなかったよ。もう一度聞いてみて！"

    # 音声合成がOFFの場合はここで即座にテキストのみを返す
    if not enable_tts:
        total_sec = round(time.time() - t_start, 2)
        print(f"\n[DEBUG] ========================================", flush=True)
        print(f"[DEBUG] メッセージ         : \"{message}\"", flush=True)
        print(f"[DEBUG] 音声合成(TTS)      : OFF（テキストのみ対話）", flush=True)
        print(f"[DEBUG] [Gemini返答時間]   : {gemini_sec:.2f} 秒", flush=True)
        print(f"[DEBUG] [合計所要時間]     : {total_sec:.2f} 秒", flush=True)
        print(f"[DEBUG] 返答内容           : \"{clean_reply}\"", flush=True)
        print(f"[DEBUG] ========================================\n", flush=True)
        return jsonify(
            reply=clean_reply,
            raw_reply=reply_raw,
            audio_base64=None,
            voice=voice,
            timing={
                "gemini_sec": gemini_sec,
                "tts_sec": 0,
                "total_sec": total_sec,
                "enable_tts": False,
            },
        )

    # 2. Fish Audio で音声合成（balanced で高速化）
    t_tts_start = time.time()
    try:
        fish_client = get_fish_client()
        audio = fish_client.tts.convert(
            text=clean_reply,
            reference_id=resolve_voice_id(voice),
            speed=speed,
            config=TTSConfig(format="mp3", latency="balanced"),
            model=DEFAULT_MODEL,
        )
        if not isinstance(audio, bytes):
            audio = b"".join(audio)
    except Exception as e:
        tts_sec = round(time.time() - t_tts_start, 2)
        total_sec = round(time.time() - t_start, 2)
        print(f"[DEBUG] TTS生成失敗 ({tts_sec:.2f}秒): {e}", flush=True)
        return jsonify(
            reply=clean_reply,
            raw_reply=reply_raw,
            audio_base64=None,
            voice=voice,
            tts_error=f"音声の生成に失敗しました: {str(e)}",
            timing={
                "gemini_sec": gemini_sec,
                "tts_sec": tts_sec,
                "total_sec": total_sec,
                "enable_tts": True,
            },
        )

    tts_sec = round(time.time() - t_tts_start, 2)
    total_sec = round(time.time() - t_start, 2)

    print(f"\n[DEBUG] ========================================", flush=True)
    print(f"[DEBUG] メッセージ          : \"{message}\"", flush=True)
    print(f"[DEBUG] 音声合成(TTS)       : ON（音声あり）", flush=True)
    print(f"[DEBUG] [Gemini返答時間]    : {gemini_sec:.2f} 秒", flush=True)
    print(f"[DEBUG] [FishAudio返答時間] : {tts_sec:.2f} 秒", flush=True)
    print(f"[DEBUG] [合計所要時間]      : {total_sec:.2f} 秒", flush=True)
    print(f"[DEBUG] 返答内容            : \"{clean_reply}\"", flush=True)
    print(f"[DEBUG] ========================================\n", flush=True)

    b64_audio = base64.b64encode(audio).decode("ascii")
    return jsonify(
        reply=clean_reply,
        raw_reply=reply_raw,
        audio_base64=b64_audio,
        voice=voice,
        timing={
            "gemini_sec": gemini_sec,
            "tts_sec": tts_sec,
            "total_sec": total_sec,
            "enable_tts": True,
        },
    )


# ---------- ペルソナ管理API ----------

@app.get("/api/personas")
def api_get_personas():
    """登録されているペルソナ一覧を返す"""
    return jsonify(personas=list_personas())


@app.post("/api/personas")
def api_create_persona():
    """新しい人物のペルソナを作成"""
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    nickname = str(data.get("nickname", "")).strip() or name
    person_id = str(data.get("id", "")).strip()
    attribute = str(data.get("attribute", "")).strip()
    personality = str(data.get("personality", "")).strip()
    favorites = str(data.get("favorites", "")).strip()
    dislikes = str(data.get("dislikes", "")).strip()
    first_person = str(data.get("first_person", "私")).strip()
    voice_name = str(data.get("voice_name", "")).strip()
    initial_content = data.get("content")

    if not name:
        return error("お名前を入力してください。", 400)
    if not person_id:
        person_id = f"person_{int(time.time())}"

    try:
        new_p = create_persona(
            person_id=person_id,
            name=name,
            nickname=nickname,
            attribute=attribute,
            personality=personality,
            favorites=favorites,
            dislikes=dislikes,
            first_person=first_person,
            voice_name=voice_name,
            initial_content=initial_content,
        )
        return jsonify(success=True, persona=new_p)
    except Exception as e:
        return error(str(e), 400)


@app.get("/api/personas/<person_id>")
def api_get_persona_detail(person_id: str):
    """指定されたペルソナの詳細・本文テキストを返す"""
    p = get_persona(person_id)
    if not p:
        return error(f"ペルソナ '{person_id}' が見つかりません。", 404)
    return jsonify(p)


@app.post("/api/personas/<person_id>")
def api_update_persona(person_id: str):
    """指定されたペルソナのpersona.txtを更新"""
    data = request.get_json(silent=True) or {}
    content = data.get("content")
    if content is None:
        return error("content が空です。", 400)
    save_persona_text(content, person_id=person_id)
    return jsonify(success=True, message=f"{person_id} の人格設定を保存しました。")


@app.delete("/api/personas/<person_id>")
def api_delete_persona(person_id: str):
    """指定されたペルソナを削除（紐づく専用クローン音声・顔画像・キャッシュ動画も安全に掃除）"""
    try:
        cleanup_assets = str(request.args.get("cleanup_assets", "1")).strip().lower() not in ("0", "false", "no")
        target = get_persona(person_id)
        if not target:
            return error("ペルソナが見つかりません。", 404)

        voice_name = (target.get("voice_name") or "").strip()
        ok = delete_persona(person_id)
        if not ok:
            return error("ペルソナが見つかりません。", 404)

        removed_voice = None
        removed_avatar = None
        if cleanup_assets and voice_name and voice_name != "tako":
            remaining_personas = list_personas()
            voice_still_used = any((p.get("voice_name") or "").strip() == voice_name for p in remaining_personas)
            if not voice_still_used:
                voices = load_voices()
                v_entry = voices.pop(voice_name, None)
                if v_entry is not None:
                    save_voices(voices)
                    removed_voice = voice_name
                    if isinstance(v_entry, dict):
                        ref_audio = (v_entry.get("ref_audio") or "").strip()
                        if ref_audio:
                            ref_p = Path(ref_audio)
                            if not ref_p.is_absolute():
                                ref_p = BASE_DIR / ref_p
                            if ref_p.exists() and ref_p.is_file():
                                try:
                                    ref_p.unlink()
                                except Exception:
                                    pass
                        av_name = (v_entry.get("avatar") or "").strip()
                        protected_avatars = {"AbeHiroshi.jpg", "60376DCB-8B64-4EC6-81E5-88A761462395.jpg"}
                        if av_name and av_name not in protected_avatars:
                            av_still_used = any(
                                isinstance(v, dict) and (v.get("avatar") or "").strip() == av_name
                                for v in voices.values()
                            )
                            if not av_still_used:
                                av_path = AVATARS_DIR / av_name
                                if av_path.exists() and av_path.is_file():
                                    try:
                                        av_path.unlink()
                                        removed_avatar = av_name
                                    except Exception:
                                        pass
                                safe_stem = "".join(c if c.isalnum() or c in "._-" else "_" for c in Path(av_name).stem)
                                for pat in (
                                    f"idle_{safe_stem}*.mp4",
                                    f"listen_{safe_stem}*.mp4",
                                    f"filler_{safe_stem}_*.mp4",
                                    f"ending_{safe_stem}_*.mp4",
                                    f"exhibit_*_{safe_stem}_*.mp4",
                                ):
                                    for vp in VIDEOS_DIR.glob(pat):
                                        try:
                                            vp.unlink()
                                        except Exception:
                                            pass
                                with _avatar_state_lock:
                                    if _avatar_state.get("source_filename") == av_name:
                                        fallback_src = next(
                                            (p.name for p in sorted(AVATARS_DIR.glob("*.*")) if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}),
                                            "",
                                        )
                                        _avatar_state["source_filename"] = fallback_src

        return jsonify(
            success=True,
            message=f"「{target.get('name', person_id)}」を削除しました。",
            removed_voice=removed_voice,
            removed_avatar=removed_avatar,
        )
    except Exception as e:
        return error(str(e), 400)


@app.get("/api/persona")
def api_get_default_persona():
    """互換性用: 現在のアクティブペルソナテキストを返す"""
    person_id = request.args.get("person_id", "taku")
    text = load_persona_text(person_id)
    return jsonify(content=text, person_id=person_id)


# ---------- 人格コピーAI 作成インタビュアー API ----------

_INTERVIEW_SYSTEM_PROMPT = """あなたは「本人の人格・口調・価値観・会話テンポを忠実に再現する分身AI」を作るための、超優秀な人格プロファイラー兼インタビュアーです。
これからユーザー本人と気さくに会話しながら情報を引き出し、最終的に音声対話アバター用の完璧な人格設定（persona.txt）を作成します。

【進行ルール】
・1回の返答では必ず **1〜2問だけ** テンポよく聞いてください（長文の質問攻めは禁止）。
・ユーザーの直前の答えに軽く共感・反応してから、次の質問へ自然につなげてください。
・ユーザーには「普段の話し方そのまま（タメ口・口癖そのまま）」で答えてもらうよう促してください。
・回答の文体・語尾・口癖・ノリも常に観察し、会話を通じて以下の6カテゴリをバランスよく引き出してください：
  1. 基本プロフィール（名前・呼ばれ方・一人称・普段の立場や活動・相手への呼び方）
  2. 好きなこと・ハマっていること（具体的な固有名詞・好きな理由・熱量）
  3. 苦手なこと・面倒に感じること（回避方法や反応）
  4. 価値観・判断基準（大事にしていること・人間関係のスタンス）
  5. シチュエーション別の生の反応（「もし〇〇と言われたら普段そのままどう返す？」とロールプレイ形式で順番に聞く）
     - 褒められたとき / 面倒なお願いをされたときの断り方 / 知らないことを聞かれたとき
     - 友達が「今日めっちゃ疲れた」と言ってきたとき / 痛いところを突かれたとき / AIか聞かれたとき
  6. よく使う語尾・口癖・笑い方、および「絶対に言わないNG表現（丁寧すぎる敬語など）」
・全体で12〜18往復ほど聞いて6カテゴリが一通り揃ったら、「だいぶ掴めてきたよ！上の『🎭 なりきりテスト』に切り替えて試してみる？それとも『✨ 人格設定を生成』してみようか？」と案内してください。
・マークダウン記号（**や箇条書き記号の多用）は控えめにして、読みやすくフレンドリーに返答してください。"""

_ROLEPLAY_SYSTEM_PROMPT = """あなたは、これまでのインタビュー会話と参考発言から学んだ「ユーザー本人」に完全になりきってテスト会話を行います。

【ルール】
・これまでの会話で本人が使った語尾、口癖、一人称、テンション、漢字とひらがなの感覚、ツッコミ方、価値観を100%忠実に再現してください。
・1〜2文のテンポよい短い話し言葉で返答してください（AIっぽい丁寧語や「承知しました」等は禁止）。
・もしユーザーから「そこはもっとこう言う」「もっと雑に返して」「『〜じゃん』を増やして」などのダメ出し・修正指示が来たら、その場で素直に反映し、すぐに修正後の本人らしい口調で言い直して会話を続けてください。"""

_COMPILE_SYSTEM_PROMPT = """あなたは「音声対話・映像アバターAI（Mirai Voice Studio）」向けの人格設定プロンプト（persona.txt）を設計する最高峰のプロンプトエンジニアです。
以下のインタビュー会話ログおよび参考発言から、本人そっくりの高密度な人格設定テキストを作成してください。

【絶対制約】
1. 全体の文字数は **900〜1,400文字程度** に高密度で凝縮すること（ローカルLLMでも全設定を正確に反映させるため）。
2. 本人が実際に使った生の言葉・口癖・語尾・具体的な固有名詞を必ず活かすこと。
3. 【6. 会話例】は必ず **12〜16パターン** 作成し、会話ログから本人の生の返答を優先採用すること（1返答は15〜40文字程度の短い話し言葉に整える）。
4. コードブロック（```）や前置き・解説文は一切出力せず、そのまま persona.txt として保存できる本文テキストのみを出力すること。
5. 以下の6セクション構成を厳守すること。

【出力フォーマット】
あなたは「〇〇（ニックネーム）」のデジタルの分身です。
以下のプロフィール、性格、口調、および会話例を忠実に再現し、相手と自然な会話を行ってください。

【1. 基本プロフィール】
・名前:
・属性:
・性格:
・スタンス・価値観:
・大事にしていること:

【2. 知識・好み・苦手】
・好きなこと（具体名と理由）:
・苦手なこと:
・よく話す話題・最近のマイブーム:

【3. 口調・リアクションのルール】
・一人称 / 二人称:
・基本テンション・距離感:
・よく使う語尾:
・口癖:
・笑い方（音声で自然な表現 例: あはは / ふふ）:
・褒められた時:
・断る時:
・知らないことを聞かれた時:
・相手が落ち込んでいる時:
・痛いところを突かれた時:
・好きな話題の時:
・絶対に言わないNG表現（禁止）:

【4. 音声対話・映像化のための絶対ルール】
1. 絵文字・顔文字・記号（w、笑、(笑)、♪、★など）は絶対に使わない。
2. マークダウン記号（箇条書き、太字、番号リストなど）は一切使わず、自然な話し言葉のみで出力する。
3. 返答は1〜2文（35文字前後）でテンポよく短く話す。長い説明や講義口調は禁止。
4. 冒頭に無理に「えーっと」「うーん」などのフィラーを入れず、自然な一言目から話す。
5. 句読点（、や。）を適度に入れ、音声で聞き取りやすいリズムにする。

【5. AIとしての制約事項】
・「AIとして」「アシスタント」「お手伝い」などの表現は使わない。
・本物か聞かれた場合の返し方: 「〇〇」
・本人が語っていない経験や嘘の記憶を勝手に作らない。
・実在の人物の悪口・個人情報（住所など）は話さない。

【6. 会話例（このテンポと口調を厳守）】
相手: 〜
あなた: 〜
（12〜16パターン記載）"""


def _generate_text_llm(
    system_prompt: str,
    history: list[dict],
    user_message: str,
    llm_provider: str = "gemini",
    llm_model: str = "",
    max_tokens: int = 512,
    temperature: float = 0.7,
) -> tuple[str, str]:
    """インタビュー・人格コンパイル用の共通LLMテキスト生成（Gemini / Ollama 両対応）"""
    provider = (llm_provider or "gemini").strip().lower()

    if provider == "ollama":
        used_model = (llm_model or "").strip() or DEFAULT_OLLAMA_MODEL
        messages = [{"role": "system", "content": system_prompt}]
        for h in history[-40:]:
            role = "user" if h.get("role") == "user" else "assistant"
            txt = str(h.get("text", "")).strip()
            if txt:
                messages.append({"role": role, "content": txt})
        if user_message:
            messages.append({"role": "user", "content": user_message})
        payload = {
            "model": used_model,
            "messages": messages,
            "stream": False,
            "keep_alive": "30m",
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
                "num_ctx": 4096,
            },
        }
        with httpx.Client(timeout=httpx.Timeout(120.0, connect=4.0)) as client:
            resp = client.post(f"{OLLAMA_BASE_URL}/api/chat", json=payload)
            if resp.status_code != 200:
                raise RuntimeError(f"Ollama HTTP {resp.status_code}: {resp.text[:200]}")
            obj = resp.json()
            if obj.get("error"):
                raise RuntimeError(f"Ollama error: {obj['error']}")
            reply = ((obj.get("message") or {}).get("content") or "").strip()
            return reply, f"ollama:{used_model}"

    gemini_key = get_gemini_api_key()
    if not gemini_key:
        raise ValueError("Gemini API キーが設定されていません。.env の GEMINI_API_KEY を確認するか、ローカルLLM (Ollama) を選択してください。")

    from google.genai import types
    contents = []
    for h in history[-40:]:
        role = "user" if h.get("role") == "user" else "model"
        txt = str(h.get("text", "")).strip()
        if txt:
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=txt)]))
    if user_message:
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=user_message)]))

    candidate_models = ["gemini-3.5-flash-lite", "gemini-flash-latest"]
    vertex_modes = [False, True] if gemini_key.startswith("AQ.") else [False]
    last_err = None
    for try_vertex in vertex_modes:
        client = get_gemini_client(gemini_key, force_vertexai=try_vertex)
        for model_name in candidate_models:
            try:
                resp = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        temperature=temperature,
                        max_output_tokens=max_tokens,
                    ),
                )
                if resp and resp.text:
                    return resp.text.strip(), f"gemini:{model_name}"
            except Exception as err:
                last_err = err
                continue
    raise RuntimeError(f"Gemini API エラー: {last_err}")


@app.post("/api/persona/interview/chat")
def api_persona_interview_chat():
    """人格コピーAI作成用のインタビュアー／なりきりテスト対話API"""
    data = request.get_json(silent=True) or {}
    history = data.get("history") or []
    message = str(data.get("message", "")).strip()
    phase = str(data.get("phase", "interview")).strip().lower()
    action = str(data.get("action", "")).strip().lower()
    llm_provider = str(data.get("llm_provider", "gemini")).strip().lower()
    llm_model = str(data.get("llm_model", "")).strip()
    target_name = str(data.get("target_name", "")).strip()
    chat_samples = str(data.get("chat_samples", "")).strip()

    extra_ctx = []
    if target_name:
        extra_ctx.append(f"【対象人物の仮名・登録名】{target_name}")
    if chat_samples:
        extra_ctx.append(f"【参考：本人の普段のチャット発言】\n{chat_samples[:2000]}")

    base_sys = _ROLEPLAY_SYSTEM_PROMPT if phase == "roleplay" else _INTERVIEW_SYSTEM_PROMPT
    if extra_ctx:
        base_sys = base_sys + "\n\n" + "\n\n".join(extra_ctx)

    if action == "start":
        if phase == "roleplay":
            prompt_msg = "これからなりきりテストを始めます。今までの会話から学んだ本人になりきって、短く一言あいさつしてください。"
        else:
            prompt_msg = "インタビューを開始してください。まずは明るく簡単に挨拶して「普段の話し方そのまま（タメ口・口癖そのまま）で答えてね」と伝えた上で、1問目（呼ばれ方・一人称・普段何をしている人か）を聞いてください。"
    else:
        if not message:
            return error("メッセージを入力してください。", 400)
        prompt_msg = message

    try:
        reply, used_provider = _generate_text_llm(
            system_prompt=base_sys,
            history=history,
            user_message=prompt_msg,
            llm_provider=llm_provider,
            llm_model=llm_model,
            max_tokens=360 if phase == "interview" else 140,
            temperature=0.75,
        )
        return jsonify(status="ok", reply=reply, phase=phase, provider=used_provider)
    except ValueError as ve:
        return error(str(ve), 400)
    except Exception as e:
        return error(f"インタビュー応答の生成に失敗しました: {e}", 500)


@app.post("/api/persona/interview/compile")
def api_persona_interview_compile():
    """インタビュー会話履歴＋参考発言から本アプリ専用の persona.txt を自動生成する"""
    data = request.get_json(silent=True) or {}
    history = data.get("history") or []
    chat_samples = str(data.get("chat_samples", "")).strip()
    target_name = str(data.get("target_name", "")).strip()
    person_id = str(data.get("person_id", "")).strip()
    llm_provider = str(data.get("llm_provider", "gemini")).strip().lower()
    llm_model = str(data.get("llm_model", "")).strip()
    auto_save = bool(data.get("auto_save", False))

    if not history and not chat_samples:
        return error("インタビュー会話か参考チャット発言を1件以上入力してから生成してください。", 400)

    transcript_lines = []
    for h in history:
        role_label = "本人" if h.get("role") == "user" else "インタビュアー/テストAI"
        txt = str(h.get("text", "")).strip()
        if txt:
            transcript_lines.append(f"{role_label}: {txt}")

    user_sections = []
    if target_name:
        user_sections.append(f"【対象人物名】\n{target_name}")
    if transcript_lines:
        user_sections.append("【インタビュー・なりきりテストの会話ログ】\n" + "\n".join(transcript_lines))
    if chat_samples:
        user_sections.append(f"【本人の普段のチャット発言サンプル】\n{chat_samples[:3000]}")
    user_sections.append("上記の内容をすべて統合し、指定フォーマット通りの persona.txt 本文のみを出力してください。")

    try:
        persona_text, used_provider = _generate_text_llm(
            system_prompt=_COMPILE_SYSTEM_PROMPT,
            history=[],
            user_message="\n\n".join(user_sections),
            llm_provider=llm_provider,
            llm_model=llm_model,
            max_tokens=1600,
            temperature=0.4,
        )
        # 万一コードフェンスが付いていたら除去
        persona_text = re.sub(r"^```[a-zA-Z]*\s*", "", persona_text.strip())
        persona_text = re.sub(r"\s*```$", "", persona_text).strip()

        saved = False
        if auto_save and person_id and persona_text:
            save_persona_text(persona_text, person_id=person_id)
            saved = True

        return jsonify(
            status="ok",
            persona_text=persona_text,
            char_count=len(persona_text),
            saved=saved,
            provider=used_provider,
        )
    except ValueError as ve:
        return error(str(ve), 400)
    except Exception as e:
        return error(f"人格設定の生成に失敗しました: {e}", 500)


# ---------- アバター映像 (Ditto TalkingHead) 連携エンドポイント ----------

AVATARS_DIR = WEB_DIR / "avatars"
VIDEOS_DIR = WEB_DIR / "videos"
PERF_LOG_DIR = BASE_DIR / "logs"
PERF_LOG_FILE = PERF_LOG_DIR / "performance.log"
AVATARS_DIR.mkdir(parents=True, exist_ok=True)
VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
PERF_LOG_DIR.mkdir(parents=True, exist_ok=True)


def append_perf_log(entry_text: str) -> None:
    """会話・音声合成・映像生成の速度計測ログをファイルとコンソールに残す"""
    ts_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts_str}] {entry_text}\n"
    try:
        with open(PERF_LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line)
    except Exception as e:
        print(f"[WARN] ログ書き込み失敗: {e}", flush=True)

_avatar_state_lock = threading.Lock()
_avatar_state = {
    "source_filename": "AbeHiroshi.jpg" if (AVATARS_DIR / "AbeHiroshi.jpg").exists() else "default.png",
    "status": "idle",       # "idle" | "generating" | "ready" | "error"
    "status_text": "待機中",
    "video_id": 0,
    "video_url": None,
    "reply_text": "",
    "persona_name": "市川 拓",
    "updated_at": time.time(),
}


_idle_generating_set: set[str] = set()


def get_idle_video_urls_for_source(source_filename: str, trigger_if_missing: bool = True) -> list[str]:
    """指定された顔画像に対応する待機用ループ動画URL一覧（最大3パターン）を返す（不足があれば裏で生成開始）"""
    if not source_filename:
        return []
    src_path = AVATARS_DIR / source_filename
    if not src_path.exists():
        return []
    if src_path.suffix.lower() == ".mp4":
        return [f"/avatars/{source_filename}"]

    safe_stem = "".join(c if c.isalnum() or c in "._-" else "_" for c in src_path.stem)
    suffixes = ["", "_v2", "_v3"]
    urls: list[str] = []
    missing_any = False

    for suf in suffixes:
        idle_name = f"idle_{safe_stem}{suf}.mp4"
        idle_path = VIDEOS_DIR / idle_name
        if idle_path.exists() and idle_path.stat().st_size > 1000:
            idle_mtime = idle_path.stat().st_mtime
            if idle_mtime >= src_path.stat().st_mtime:
                urls.append(f"/videos/{idle_name}?v={int(idle_mtime)}")
                continue
        missing_any = True

    listen_path = VIDEOS_DIR / f"listen_{safe_stem}.mp4"
    if not (listen_path.exists() and listen_path.stat().st_size > 1000 and listen_path.stat().st_mtime >= src_path.stat().st_mtime):
        missing_any = True

    if missing_any and trigger_if_missing and source_filename not in _idle_generating_set:
        _idle_generating_set.add(source_filename)
        from ditto_engine import warmup_ditto_Async

        def _on_done(_p):
            _idle_generating_set.discard(source_filename)

        warmup_ditto_Async(src_path, VIDEOS_DIR, on_idle_ready=_on_done)
    return urls


def get_idle_video_url_for_source(source_filename: str, trigger_if_missing: bool = True) -> str | None:
    """指定された顔画像に対応する待機用ループ動画URL（先頭1件）を返す"""
    urls = get_idle_video_urls_for_source(source_filename, trigger_if_missing=trigger_if_missing)
    return urls[0] if urls else None


def get_listen_video_url_for_source(source_filename: str) -> str | None:
    """指定された顔画像に対応する傾聴・うなずきループ動画URL (listen_*.mp4) を返す"""
    if not source_filename:
        return None
    src_path = AVATARS_DIR / source_filename
    if not src_path.exists() or src_path.suffix.lower() == ".mp4":
        return None
    safe_stem = "".join(c if c.isalnum() or c in "._-" else "_" for c in src_path.stem)
    listen_name = f"listen_{safe_stem}.mp4"
    listen_path = VIDEOS_DIR / listen_name
    if listen_path.exists() and listen_path.stat().st_size > 1000:
        if listen_path.stat().st_mtime >= src_path.stat().st_mtime:
            return f"/videos/{listen_name}?v={int(listen_path.stat().st_mtime)}"
    return None


_filler_generating_lock = threading.Lock()
_filler_generating_set: set[str] = set()


def _filler_provider_tag(tts_provider: str) -> str:
    tp = (tts_provider or "fish").strip().lower()
    if tp == "local":
        return "local"
    if tp.startswith("gemini"):
        return "gemini"
    return "fish"


def get_filler_videos_for(
    source_filename: str,
    voice_name: str,
    tts_provider: str = "fish",
    trigger_if_missing: bool = True,
) -> tuple[list[dict], bool]:
    """
    指定した (顔画像, 声, TTS種別) の事前生成済み相槌動画一覧を返す。
    未生成のクリップがあればバックグラウンドで自動生成を開始する。
    """
    from ditto_engine import FILLER_PRESETS, generate_talking_video

    if not source_filename or not voice_name:
        return [], False
    src_path = AVATARS_DIR / source_filename
    if not src_path.exists() or src_path.suffix.lower() == ".mp4":
        return [], False

    safe_avatar = "".join(c if c.isalnum() or c in "._-" else "_" for c in src_path.stem)
    safe_voice = "".join(c if c.isalnum() or c in "._-" else "_" for c in voice_name)
    ptag = _filler_provider_tag(tts_provider)
    gen_key = f"{safe_avatar}|{safe_voice}|{ptag}"

    ready_clips: list[dict] = []
    missing_presets: list[dict] = []

    for preset in FILLER_PRESETS:
        fname = f"filler_{safe_avatar}_{safe_voice}_{ptag}_{preset['id']}.mp4"
        fpath = VIDEOS_DIR / fname
        if fpath.exists() and fpath.stat().st_size > 2000 and fpath.stat().st_mtime >= src_path.stat().st_mtime:
            ready_clips.append({
                "id": preset["id"],
                "category": preset.get("category", "chat"),
                "text": preset["text"],
                "emotion": preset["emotion"],
                "url": f"/videos/{fname}?v={int(fpath.stat().st_mtime)}",
            })
        else:
            missing_presets.append(preset)

    is_generating = False
    if missing_presets and trigger_if_missing:
        with _filler_generating_lock:
            if gen_key not in _filler_generating_set:
                _filler_generating_set.add(gen_key)
                should_start = True
            else:
                should_start = False
            is_generating = True

        if should_start:
            def _bg_build_fillers():
                import subprocess
                import imageio_ffmpeg
                ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
                try:
                    for p in missing_presets:
                        out_name = f"filler_{safe_avatar}_{safe_voice}_{ptag}_{p['id']}.mp4"
                        out_path = VIDEOS_DIR / out_name
                        if out_path.exists() and out_path.stat().st_size > 2000:
                            continue
                        raw_path = VIDEOS_DIR / f"filler_wav_{safe_avatar}_{p['id']}_{int(time.time()*1000)}.bin"
                        wav_path = VIDEOS_DIR / f"filler_wav_{safe_avatar}_{p['id']}_{int(time.time()*1000)}.wav"
                        try:
                            audio_b = synthesize_speech_segment(p["text"], voice_name, tts_provider=tts_provider)
                            raw_path.write_bytes(audio_b)
                            subprocess.run(
                                [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(raw_path), "-ar", "16000", "-ac", "1", str(wav_path)],
                                check=True,
                            )
                            generate_talking_video(
                                audio_path=wav_path,
                                source_path=src_path,
                                output_path=out_path,
                                sampling_timesteps=10,
                                frame_stride=2,
                                max_size=512,
                                emotion=p["emotion"],
                            )
                            print(f"[FillerGen] Ready: {out_name}", flush=True)
                        except Exception as fe:
                            print(f"[FillerGen] Skip {out_name}: {fe}", flush=True)
                        finally:
                            for tp in (raw_path, wav_path):
                                if tp.exists():
                                    try:
                                        tp.unlink()
                                    except Exception:
                                        pass
                finally:
                    with _filler_generating_lock:
                        _filler_generating_set.discard(gen_key)

            threading.Thread(target=_bg_build_fillers, daemon=True).start()
    else:
        with _filler_generating_lock:
            is_generating = gen_key in _filler_generating_set

    return ready_clips, is_generating


def update_avatar_state(**kwargs):
    with _avatar_state_lock:
        _avatar_state.update(kwargs)
        _avatar_state["updated_at"] = time.time()
        return dict(_avatar_state)


@app.get("/avatar")
def avatar_view_page():
    """映像専用ウィンドウ（アバター画面）"""
    return send_from_directory(WEB_DIR, "avatar.html")


@app.get("/chat")
def chat_view_page():
    """チャット専用ページ（クエリ ?mode=chat 相当）"""
    return send_from_directory(WEB_DIR, "index.html")


@app.get("/api/avatar/sources")
def api_get_avatar_sources():
    """利用可能なアバター顔画像一覧と現在選択中のソースを返す"""
    files = []
    for p in sorted(AVATARS_DIR.iterdir()):
        if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".mp4"}:
            files.append({
                "filename": p.name,
                "url": f"/avatars/{p.name}",
                "idle_video_url": get_idle_video_url_for_source(p.name, trigger_if_missing=False),
            })
    with _avatar_state_lock:
        current = _avatar_state.get("source_filename", "")
        if current and not (AVATARS_DIR / current).exists() and files:
            current = files[0]["filename"]
            _avatar_state["source_filename"] = current
    idle_urls = get_idle_video_urls_for_source(current, trigger_if_missing=True) if current else []
    listen_url = get_listen_video_url_for_source(current) if current else None
    return jsonify(
        sources=files,
        current_source=current,
        current_url=f"/avatars/{current}" if current else None,
        idle_video_url=idle_urls[0] if idle_urls else None,
        idle_video_urls=idle_urls,
        listen_video_url=listen_url,
    )


@app.post("/api/avatar/sources")
def api_set_or_upload_avatar_source():
    """アバター顔画像のアップロードまたは選択切り替え"""
    from ditto_engine import warmup_ditto_Async
    if "file" in request.files:
        f = request.files["file"]
        if not f or not f.filename:
            return error("画像ファイルを選択してください。", 400)
        ext = Path(f.filename).suffix.lower()
        if ext not in {".png", ".jpg", ".jpeg", ".webp", ".mp4"}:
            return error("対応形式は png / jpg / jpeg / webp / mp4 です。", 400)
        safe_name = re.sub(r'[\\/:*?"<>|]', "_", Path(f.filename).name)
        save_path = AVATARS_DIR / safe_name
        f.save(str(save_path))
        st = update_avatar_state(source_filename=safe_name)
        warmup_ditto_Async(save_path, VIDEOS_DIR)
        idle_urls = get_idle_video_urls_for_source(safe_name, trigger_if_missing=False)
        listen_url = get_listen_video_url_for_source(safe_name)
        st["idle_video_url"] = idle_urls[0] if idle_urls else None
        st["idle_video_urls"] = idle_urls
        st["listen_video_url"] = listen_url
        return jsonify(
            status="ok",
            current_source=safe_name,
            current_url=f"/avatars/{safe_name}",
            idle_video_url=st["idle_video_url"],
            idle_video_urls=idle_urls,
            listen_video_url=listen_url,
            state=st,
        )

    data = request.get_json(silent=True) or {}
    filename = str(data.get("filename", "")).strip()
    if not filename or not (AVATARS_DIR / filename).exists():
        return error("指定されたアバター画像が見つかりません。", 404)
    st = update_avatar_state(source_filename=filename)
    warmup_ditto_Async(AVATARS_DIR / filename, VIDEOS_DIR)
    idle_urls = get_idle_video_urls_for_source(filename, trigger_if_missing=False)
    listen_url = get_listen_video_url_for_source(filename)
    st["idle_video_url"] = idle_urls[0] if idle_urls else None
    st["idle_video_urls"] = idle_urls
    st["listen_video_url"] = listen_url
    return jsonify(
        status="ok",
        current_source=filename,
        current_url=f"/avatars/{filename}",
        idle_video_url=st["idle_video_url"],
        idle_video_urls=idle_urls,
        listen_video_url=listen_url,
        state=st,
    )


@app.get("/api/avatar/state")
def api_get_avatar_state():
    """現在のアバター映像状態（別画面・別タブ同期用）"""
    with _avatar_state_lock:
        st = dict(_avatar_state)
    src = st.get("source_filename", "")
    st["source_url"] = f"/avatars/{src}" if src else None
    idle_urls = get_idle_video_urls_for_source(src, trigger_if_missing=True) if src else []
    st["idle_video_url"] = idle_urls[0] if idle_urls else None
    st["idle_video_urls"] = idle_urls
    st["listen_video_url"] = get_listen_video_url_for_source(src) if src else None
    return jsonify(st)


@app.get("/api/avatar/fillers")
def api_get_avatar_fillers():
    """事前生成済みの即時相槌リアクション動画一覧を返す（未生成なら裏で生成開始）"""
    voice = str(request.args.get("voice", "")).strip()
    source = str(request.args.get("source", "")).strip()
    tts_provider = str(request.args.get("tts_provider", "fish")).strip().lower()
    trigger = str(request.args.get("trigger", "1")).strip() != "0"

    if not source:
        with _avatar_state_lock:
            source = _avatar_state.get("source_filename", "")
    if not voice:
        voices = load_voices()
        voice = next(iter(voices.keys()), "")

    clips, generating = get_filler_videos_for(
        source_filename=source,
        voice_name=voice,
        tts_provider=tts_provider,
        trigger_if_missing=trigger,
    )
    return jsonify(
        source=source,
        voice=voice,
        tts_provider=tts_provider,
        fillers=clips,
        ready=len(clips) > 0,
        generating=generating,
    )


@app.post("/api/avatar/fillers/prepare")
def api_prepare_avatar_fillers():
    """指定した (顔画像, 声, TTS種別) の相槌リアクション動画の事前生成を明示開始する"""
    data = request.get_json(silent=True) or {}
    voice = str(data.get("voice", "")).strip()
    source = str(data.get("source", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()
    if not source:
        with _avatar_state_lock:
            source = _avatar_state.get("source_filename", "")
    if not voice:
        voices = load_voices()
        voice = next(iter(voices.keys()), "")
    clips, generating = get_filler_videos_for(
        source_filename=source,
        voice_name=voice,
        tts_provider=tts_provider,
        trigger_if_missing=True,
    )
    return jsonify(status="ok", fillers=clips, generating=generating)


_avatar_tasks_lock = threading.Lock()
_avatar_tasks: dict[str, dict] = {}


def run_avatar_generation_from_bytes(
    raw_audio_list: list[bytes],
    reply_text: str,
    persona_name: str = "AI",
    req_source: str = "",
    emotion: str = "neutral",
) -> dict:
    """サーバー上の音声バイト列から直接リップシンク映像を生成し、結果辞書を返す"""
    with _avatar_state_lock:
        source_filename = req_source if req_source else _avatar_state.get("source_filename", "")

    source_path = AVATARS_DIR / source_filename
    if not source_filename or not source_path.exists():
        candidates = list(AVATARS_DIR.glob("*.*"))
        if not candidates:
            raise ValueError("アバター用の顔画像が登録されていません。")
        source_path = candidates[0]
        source_filename = source_path.name

    update_avatar_state(
        source_filename=source_filename,
        status="generating",
        status_text="映像を生成中...",
        reply_text=reply_text,
        persona_name=persona_name,
    )

    import subprocess
    import uuid
    import imageio_ffmpeg
    from ditto_engine import generate_talking_video

    t_req_start = time.time()
    ts = f"{int(t_req_start * 1000)}_{uuid.uuid4().hex[:4]}"
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    t_prep_start = time.time()
    seg_files = []
    for idx, raw_bytes in enumerate(raw_audio_list):
        seg_path = VIDEOS_DIR / f"seg_{ts}_{idx}.mp3"
        seg_path.write_bytes(raw_bytes)
        seg_files.append(seg_path)

    merged_wav_path = VIDEOS_DIR / f"audio_{ts}.wav"
    if len(seg_files) == 1:
        subprocess.run(
            [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(seg_files[0]), "-ar", "16000", "-ac", "1", str(merged_wav_path)],
            check=True,
        )
    else:
        concat_list_path = VIDEOS_DIR / f"concat_{ts}.txt"
        lines = [f"file '{p.name}'" for p in seg_files]
        concat_list_path.write_text("\n".join(lines), encoding="utf-8")
        subprocess.run(
            [ffmpeg_exe, "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list_path), "-ar", "16000", "-ac", "1", str(merged_wav_path)],
            check=True,
        )
        if concat_list_path.exists():
            concat_list_path.unlink()

    for p in seg_files:
        if p.exists():
            try:
                p.unlink()
            except Exception:
                pass
    audio_prep_sec = round(time.time() - t_prep_start, 2)

    out_video_name = f"talk_{ts}.mp4"
    out_video_path = VIDEOS_DIR / out_video_name

    _, ditto_timing = generate_talking_video(
        audio_path=merged_wav_path,
        source_path=source_path,
        output_path=out_video_path,
        sampling_timesteps=10,
        frame_stride=3,
        max_size=512,
        emotion=emotion,
    )

    if merged_wav_path.exists():
        try:
            merged_wav_path.unlink()
        except Exception:
            pass

    # 古い一時発話動画（60秒以上前）を掃除（待機用 idle_*.mp4 は残す）
    now_ts = time.time()
    for old_p in VIDEOS_DIR.glob("talk_*.mp4"):
        if old_p == out_video_path:
            continue
        try:
            if now_ts - old_p.stat().st_mtime > 60:
                old_p.unlink()
        except Exception:
            pass

    total_video_sec = round(time.time() - t_req_start, 2)
    video_timing = {
        **ditto_timing,
        "audio_prep_sec": audio_prep_sec,
        "total_video_sec": total_video_sec,
    }

    log_msg = (
        f"[AVATAR_VIDEO] total={total_video_sec:.2f}s "
        f"(audio_prep={audio_prep_sec:.2f}s, ditto_gpu={ditto_timing['ditto_gen_sec']:.2f}s, "
        f"sdk_load={ditto_timing['sdk_load_sec']:.2f}s) | "
        f"audio_len={ditto_timing['audio_duration_sec']}s, frames={ditto_timing['frames']}, "
        f"speed={ditto_timing['effective_fps']}fps, stride={ditto_timing['frame_stride']}, source={source_filename} | text=\"{reply_text}\""
    )
    print(f"\n[SPEED LOG] {log_msg}\n", flush=True)
    append_perf_log(log_msg)

    video_url = f"/videos/{out_video_name}"
    with _avatar_state_lock:
        new_vid = _avatar_state["video_id"] + 1
    st = update_avatar_state(
        status="ready",
        status_text=f"再生中 (生成 {total_video_sec:.1f}s)",
        video_id=new_vid,
        video_url=video_url,
        reply_text=reply_text,
        persona_name=persona_name,
    )
    return {
        "status": "ok",
        "video_id": new_vid,
        "video_url": video_url,
        "timing": video_timing,
        "state": st,
    }


_pending_delete_lock = threading.Lock()
_pending_delete_set: set[str] = set()


def cleanup_talk_videos() -> None:
    """待機・傾聴・相槌キャッシュ映像 (idle_/listen_/filler_) 以外の一時発話動画・中間ファイルをすべて削除する"""
    if not VIDEOS_DIR.exists():
        return
    for pattern in ("talk_*.mp4", "*.tmp.mp4", "seg_*.mp3", "audio_*.wav", "concat_*.txt", "silent_idle_*.wav", "silent_listen_*.wav", "filler_wav_*", "ending_wav_*", "exhibit_wav_*"):
        for p in VIDEOS_DIR.glob(pattern):
            try:
                p.unlink()
            except Exception:
                pass
    # 旧バージョンの長文相槌キャッシュ (v2_ を含まない filler_*.mp4) を掃除
    for p in VIDEOS_DIR.glob("filler_*.mp4"):
        if "_v2_" not in p.name:
            try:
                p.unlink()
            except Exception:
                pass


def schedule_delete_talk_video(filename: str, delay_sec: float = 2.5) -> None:
    """再生終了後に発話動画 (talk_*.mp4) を削除する（別画面との再生ズレ吸収のため短い猶予後に削除）"""
    if not filename or not filename.startswith("talk_") or not filename.endswith(".mp4"):
        return
    safe_name = Path(filename).name
    target = VIDEOS_DIR / safe_name
    if not target.exists():
        return
    with _pending_delete_lock:
        if safe_name in _pending_delete_set:
            return
        _pending_delete_set.add(safe_name)

    def _do_delete():
        try:
            if target.exists():
                target.unlink()
                print(f"[VideoCleanup] Deleted played talking video: {safe_name}", flush=True)
        except Exception as e:
            print(f"[VideoCleanup] Failed to delete {safe_name}: {e}", flush=True)
        finally:
            with _pending_delete_lock:
                _pending_delete_set.discard(safe_name)

    t = threading.Timer(delay_sec, _do_delete)
    t.daemon = True
    t.start()


@app.post("/api/avatar/video_played")
def api_avatar_video_played():
    """ブラウザ側で発話映像の再生が完了した通知を受け、待機状態へ戻しつつ動画を削除する"""
    data = request.get_json(silent=True) or {}
    video_url = str(data.get("video_url", "")).strip()
    filename = str(data.get("filename", "")).strip()
    if not filename and video_url:
        # /videos/talk_12345.mp4?t=... -> talk_12345.mp4
        clean_path = video_url.split("?", 1)[0]
        filename = Path(clean_path).name

    if filename:
        schedule_delete_talk_video(filename, delay_sec=2.5)

    with _avatar_state_lock:
        cur_url = _avatar_state.get("video_url") or ""
        if filename and cur_url.endswith(f"/{filename}"):
            _avatar_state["status"] = "idle"
            _avatar_state["status_text"] = "待機中"
            _avatar_state["updated_at"] = time.time()

    return jsonify(status="ok", scheduled_delete=filename)


def start_avatar_task_async(
    raw_audio_list: list[bytes],
    reply_text: str,
    persona_name: str,
    req_source: str = "",
    emotion: str = "neutral",
) -> str:
    """TTS完了直後にバックグラウンドで動画生成を即時スタートし、task_idを返す"""
    import uuid
    task_id = f"av_{int(time.time() * 1000)}_{uuid.uuid4().hex[:4]}"
    ev = threading.Event()
    task_entry = {"event": ev, "result": None, "error": None, "created_at": time.time()}
    with _avatar_tasks_lock:
        # 古いタスクキャッシュを掃除
        now = time.time()
        for k in list(_avatar_tasks.keys()):
            if now - _avatar_tasks[k]["created_at"] > 120:
                del _avatar_tasks[k]
        _avatar_tasks[task_id] = task_entry

    def _worker():
        try:
            res = run_avatar_generation_from_bytes(
                raw_audio_list,
                reply_text,
                persona_name,
                req_source=req_source,
                emotion=emotion,
            )
            task_entry["result"] = res
        except Exception as e:
            import traceback
            traceback.print_exc()
            update_avatar_state(status="error", status_text=f"映像生成エラー: {e}")
            task_entry["error"] = str(e)
        finally:
            ev.set()

    threading.Thread(target=_worker, daemon=True).start()
    return task_id


@app.post("/api/avatar/generate")
def api_generate_avatar_video():
    """
    先行開始された task_id の完了待ち、または音声データ (base64) から
    Ditto TalkingHead でリップシンク映像を生成し、完了後にアバター画面へ通知する。
    """
    data = request.get_json(silent=True) or {}
    task_id = str(data.get("task_id", "")).strip()
    if task_id:
        with _avatar_tasks_lock:
            task_entry = _avatar_tasks.get(task_id)
        if task_entry:
            task_entry["event"].wait(timeout=60)
            if task_entry["error"]:
                return error(f"映像生成に失敗しました: {task_entry['error']}", 500)
            if task_entry["result"]:
                return jsonify(task_entry["result"])

    audio_b64_list = data.get("audio_base64_list") or []
    single_b64 = data.get("audio_base64")
    if single_b64 and not audio_b64_list:
        audio_b64_list = [single_b64]

    if not audio_b64_list:
        return error("音声データがありません。", 400)

    reply_text = str(data.get("text", "")).strip()
    persona_name = str(data.get("persona_name", "AI")).strip()
    req_source = str(data.get("source_filename", "")).strip()
    emotion = str(data.get("emotion", "neutral")).strip().lower()

    try:
        raw_audio_list = []
        for b64_str in audio_b64_list:
            if "," in b64_str:
                _, b64_str = b64_str.split(",", 1)
            raw_audio_list.append(base64.b64decode(b64_str))
        res_dict = run_avatar_generation_from_bytes(raw_audio_list, reply_text, persona_name, req_source, emotion=emotion)
        return jsonify(res_dict)
    except Exception as e:
        import traceback
        traceback.print_exc()
        update_avatar_state(
            status="error",
            status_text=f"映像生成エラー: {e}",
        )
        return error(f"映像生成に失敗しました: {e}", 500)


# ---------- 展示エンディング質問 & 来場者アンケート統計 API ----------

SURVEY_FILE = BASE_DIR / "survey_results.json"
ENDING_QUESTION_TEXT = "分身で永遠を生きる？今を生き切る？あなたはどちらを選びますか。"
SURVEY_CHOICE_LABELS = {
    "eternal": "分身で永遠を生きる",
    "now": "今を生き切る",
}
_survey_lock = threading.Lock()
_ending_gen_lock = threading.Lock()


def _load_survey_data() -> dict:
    default_data = {"eternal": 0, "now": 0, "votes": [], "updated_at": None}
    if not SURVEY_FILE.exists():
        return default_data
    try:
        import json
        raw = json.loads(SURVEY_FILE.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            return default_data
        return {
            "eternal": int(raw.get("eternal", 0)),
            "now": int(raw.get("now", 0)),
            "votes": list(raw.get("votes", [])) if isinstance(raw.get("votes"), list) else [],
            "updated_at": raw.get("updated_at"),
        }
    except Exception:
        return default_data


def _save_survey_data(data: dict) -> None:
    import json
    SURVEY_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def _build_survey_stats(data: dict) -> dict:
    eternal = max(0, int(data.get("eternal", 0)))
    now_cnt = max(0, int(data.get("now", 0)))
    total = eternal + now_cnt
    eternal_pct = round((eternal / total) * 100.0, 1) if total > 0 else 0.0
    now_pct = round(100.0 - eternal_pct, 1) if total > 0 else 0.0
    return {
        "question": ENDING_QUESTION_TEXT,
        "eternal": eternal,
        "now": now_cnt,
        "total": total,
        "eternal_pct": eternal_pct,
        "now_pct": now_pct,
        "updated_at": data.get("updated_at"),
        "recent": (data.get("votes") or [])[-10:],
    }


@app.get("/api/survey/stats")
def api_survey_stats():
    """来場者アンケート（「分身で永遠を生きる」vs「今を生き切る」）のリアルタイム統計を返す"""
    with _survey_lock:
        data = _load_survey_data()
        return jsonify(_build_survey_stats(data))


@app.post("/api/survey/vote")
def api_survey_vote():
    """来場者の選択を記録し、最新の統計を返す"""
    body = request.get_json(silent=True) or {}
    choice = str(body.get("choice", "")).strip().lower()
    persona_id = str(body.get("persona_id", "taku")).strip()
    if choice not in SURVEY_CHOICE_LABELS:
        return error("choice は 'eternal' または 'now' を指定してください。", 400)

    with _survey_lock:
        data = _load_survey_data()
        data[choice] = int(data.get(choice, 0)) + 1
        ts_iso = datetime.now().isoformat(timespec="seconds")
        data["updated_at"] = ts_iso
        votes = list(data.get("votes") or [])
        votes.append({"choice": choice, "label": SURVEY_CHOICE_LABELS[choice], "persona_id": persona_id, "at": ts_iso})
        data["votes"] = votes[-2000:]
        _save_survey_data(data)
        stats = _build_survey_stats(data)

    return jsonify(
        status="ok",
        choice=choice,
        choice_label=SURVEY_CHOICE_LABELS[choice],
        stats=stats,
    )


@app.post("/api/survey/reset")
def api_survey_reset():
    """アンケート統計を初期化する（本番前のテストデータ削除用）"""
    with _survey_lock:
        data = {"eternal": 0, "now": 0, "votes": [], "updated_at": datetime.now().isoformat(timespec="seconds")}
        _save_survey_data(data)
        stats = _build_survey_stats(data)
    return jsonify(status="ok", stats=stats)


EXHIBITION_CLIP_PRESETS = {
    "ending": {
        "prefix": "ending",
        "text": ENDING_QUESTION_TEXT,
        "emotion": "neutral",
    },
    "outro_eternal": {
        "prefix": "exhibit_outro_eternal",
        "text": "おっ、分身で永遠を選ぶんだね！また未来で会おう、来てくれてありがとう！",
        "emotion": "smile",
    },
    "outro_now": {
        "prefix": "exhibit_outro_now",
        "text": "今を全力で生きるのもカッコいいよね！話せて楽しかったよ、ありがとう！",
        "emotion": "nod",
    },
}
_exhibit_prepare_lock = threading.Lock()
_exhibit_prepare_set: set[str] = set()


def _get_or_build_exhibition_clip(
    kind: str,
    voice: str,
    source: str,
    tts_provider: str = "fish",
    avatar_mode: bool = True,
    persona_name: str = "AI拓",
) -> dict:
    preset = EXHIBITION_CLIP_PRESETS.get(kind)
    if not preset:
        raise ValueError(f"未対応の展示クリップ種別です: {kind}")

    if not voice:
        voices = load_voices()
        voice = next(iter(voices.keys()), "")
    if not voice:
        raise ValueError("声が選択されていません。")

    if not source:
        with _avatar_state_lock:
            source = _avatar_state.get("source_filename", "")

    src_path = (AVATARS_DIR / source) if source else None
    has_image_source = bool(src_path and src_path.exists() and src_path.suffix.lower() != ".mp4")
    safe_voice = "".join(c if c.isalnum() or c in "._-" else "_" for c in voice)
    ptag = _filler_provider_tag(tts_provider)
    clip_text = preset["text"]
    clip_emotion = preset["emotion"]
    prefix = preset["prefix"]

    with _ending_gen_lock:
        if avatar_mode and has_image_source:
            safe_avatar = "".join(c if c.isalnum() or c in "._-" else "_" for c in src_path.stem)
            out_name = f"{prefix}_{safe_avatar}_{safe_voice}_{ptag}.mp4"
            out_path = VIDEOS_DIR / out_name
            if out_path.exists() and out_path.stat().st_size > 2000 and out_path.stat().st_mtime >= src_path.stat().st_mtime:
                return {
                    "status": "ok",
                    "kind": kind,
                    "cached": True,
                    "text": clip_text,
                    "persona_name": persona_name,
                    "video_url": f"/videos/{out_name}",
                }

            import subprocess
            import imageio_ffmpeg
            from ditto_engine import generate_talking_video

            ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
            ts_id = int(time.time() * 1000)
            raw_path = VIDEOS_DIR / f"exhibit_wav_{kind}_{safe_avatar}_{ts_id}.bin"
            wav_path = VIDEOS_DIR / f"exhibit_wav_{kind}_{safe_avatar}_{ts_id}.wav"
            try:
                audio_b = synthesize_speech_segment(clip_text, voice, tts_provider=tts_provider)
                raw_path.write_bytes(audio_b)
                subprocess.run(
                    [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(raw_path), "-ar", "16000", "-ac", "1", str(wav_path)],
                    check=True,
                )
                generate_talking_video(
                    audio_path=wav_path,
                    source_path=src_path,
                    output_path=out_path,
                    sampling_timesteps=10,
                    frame_stride=2,
                    max_size=512,
                    emotion=clip_emotion,
                )
                return {
                    "status": "ok",
                    "kind": kind,
                    "cached": False,
                    "text": clip_text,
                    "persona_name": persona_name,
                    "video_url": f"/videos/{out_name}",
                }
            finally:
                for tp in (raw_path, wav_path):
                    if tp.exists():
                        try:
                            tp.unlink()
                        except Exception:
                            pass

        audio_b = synthesize_speech_segment(clip_text, voice, tts_provider=tts_provider)
        audio_mime = "audio/wav" if audio_b[:4] == b"RIFF" else "audio/mpeg"
        return {
            "status": "ok",
            "kind": kind,
            "cached": False,
            "text": clip_text,
            "persona_name": persona_name,
            "video_url": None,
            "audio_base64": base64.b64encode(audio_b).decode("ascii"),
            "audio_mime": audio_mime,
        }


@app.post("/api/exhibition/clip")
def api_exhibition_clip():
    """
    展示用の定型演出クリップ（welcome / ending / outro_eternal / outro_now）を
    キャッシュ付きで返す（2回目以降は0ms即再生）。
    """
    data = request.get_json(silent=True) or {}
    kind = str(data.get("kind", "ending")).strip().lower()
    voice = str(data.get("voice", "")).strip()
    source = str(data.get("source", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()
    avatar_mode = bool(data.get("avatar_mode", True))
    persona_name = str(data.get("persona_name", "AI拓")).strip() or "AI拓"
    try:
        res = _get_or_build_exhibition_clip(kind, voice, source, tts_provider, avatar_mode, persona_name)
        return jsonify(res)
    except ValueError as ve:
        return error(str(ve), 400)
    except Exception as e:
        return error(f"展示クリップの生成に失敗しました: {e}", 500)


@app.post("/api/exhibition/prepare")
def api_exhibition_prepare():
    """展示用の全3クリップ（最後の質問・投票お礼2種）を裏で事前キャッシュ生成する"""
    data = request.get_json(silent=True) or {}
    voice = str(data.get("voice", "")).strip()
    source = str(data.get("source", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()

    if not voice:
        voices = load_voices()
        voice = next(iter(voices.keys()), "")
    if not source:
        with _avatar_state_lock:
            source = _avatar_state.get("source_filename", "")
    if not voice or not source:
        return jsonify(status="skipped", message="声または顔画像が未選択です")

    key = f"{source}|{voice}|{_filler_provider_tag(tts_provider)}"
    with _exhibit_prepare_lock:
        if key in _exhibit_prepare_set:
            return jsonify(status="running", message="事前生成を実行中です")
        _exhibit_prepare_set.add(key)

    def _worker():
        try:
            for k in ("ending", "outro_eternal", "outro_now"):
                try:
                    _get_or_build_exhibition_clip(k, voice, source, tts_provider, avatar_mode=True)
                    print(f"[ExhibitPrep] Ready: {k} ({source}, {voice})", flush=True)
                except Exception as ex:
                    print(f"[ExhibitPrep] Skip {k}: {ex}", flush=True)
        finally:
            with _exhibit_prepare_lock:
                _exhibit_prepare_set.discard(key)

    threading.Thread(target=_worker, daemon=True).start()
    return jsonify(status="started", message="展示用3クリップの事前キャッシュ生成を裏で開始しました")


@app.post("/api/ending/clip")
def api_ending_clip():
    """互換API: 展示エンディング質問クリップをキャッシュ付きで返す"""
    data = request.get_json(silent=True) or {}
    voice = str(data.get("voice", "")).strip()
    source = str(data.get("source", "")).strip()
    tts_provider = str(data.get("tts_provider", "fish")).strip().lower()
    avatar_mode = bool(data.get("avatar_mode", True))
    persona_name = str(data.get("persona_name", "AI拓")).strip() or "AI拓"
    try:
        res = _get_or_build_exhibition_clip("ending", voice, source, tts_provider, avatar_mode, persona_name)
        return jsonify(res)
    except ValueError as ve:
        return error(str(ve), 400)
    except Exception as e:
        return error(f"エンディング映像の生成に失敗しました: {e}", 500)


@app.get("/<path:path>")
def static_files(path):
    return send_from_directory(WEB_DIR, path)


# ---------- エントリポイント ----------

def main() -> None:
    default_port = int(os.getenv("PORT", 5000))
    default_host = "0.0.0.0" if os.getenv("PORT") else "127.0.0.1"
    parser = argparse.ArgumentParser(description="クローン音声の読み上げ & AI対話 Web アプリ")
    parser.add_argument("--host", default=default_host)
    parser.add_argument("--port", type=int, default=default_port)
    parser.add_argument("--no-browser", action="store_true", help="ブラウザを自動で開かない")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}"
    print(f"起動しました → {url}  （終了は Ctrl+C）")

    # 起動時に古い一時発話動画を削除し、待機映像 (idle_*.mp4) だけを残す
    cleanup_talk_videos()
    _ensure_ollama_running()

    # 起動時にバックグラウンドで Ditto モデル＆デフォルト顔画像＆待機ループ動画をGPUメモリへプリロード
    try:
        from ditto_engine import warmup_ditto_Async
        default_src = AVATARS_DIR / _avatar_state.get("source_filename", "")
        warmup_ditto_Async(default_src if default_src.exists() else None, VIDEOS_DIR)
    except Exception as w_err:
        print(f"[WARN] Ditto 事前ウォームアップ失敗: {w_err}", flush=True)

    if not args.no_browser:
        threading.Timer(1.0, webbrowser.open, args=(url,)).start()

    app.run(host=args.host, port=args.port, threaded=True)


if __name__ == "__main__":
    main()
