"""
Local Zero-Shot Neural Voice Cloning TTS & Offline STT Engine for Mirai Voice Studio
1. Primary: GPU-accelerated Neural Zero-Shot Voice Cloning via Coqui XTTS-v2 (`tts_models/multilingual/multi-dataset/xtts_v2`)
   - Clones the user's actual vocal timbre, pitch, and speaking characteristics directly from `voice_samples/<voice>.wav`
   - Caches speaker conditioning latents (`gpt_cond_latent`, `speaker_embedding`) in GPU memory for fast (~0.5s) synthesis
2. Fallback (only if XTTS-v2 package is not installed yet): Clean Windows OneCore Japanese TTS without robotic phase-vocoder artifacts
3. Offline Japanese Speech-to-Text fallback via Windows SpeechRecognitionEngine (ja-JP).
"""

import base64
import io
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch

os.environ.setdefault("COQUI_TOS_AGREED", "1")

_xtts_lock = threading.Lock()
_xtts_model = None
_xtts_load_failed = False
_xtts_latent_cache: dict[str, tuple[torch.Tensor, torch.Tensor]] = {}

_worker_lock = threading.Lock()
_ps_proc: subprocess.Popen | None = None
_profile_cache: dict[str, dict] = {}


_BASE_TMP_DIR = Path(__file__).resolve().parent / "voice_samples" / "_tmp"


def _prepare_clean_speaker_wav(voice_name: str, sample_wav_bytes: bytes) -> Path:
    """Save a silence-trimmed, normalized 24kHz mono reference WAV for XTTS-v2 speaker conditioning."""
    _BASE_TMP_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = "".join(c if c.isalnum() or c in "._-" else "_" for c in voice_name)
    out_path = _BASE_TMP_DIR / f"ref_{safe_name}_{len(sample_wav_bytes)}.wav"
    if out_path.exists() and out_path.stat().st_size > 1000:
        return out_path

    y, sr = sf.read(io.BytesIO(sample_wav_bytes), dtype="float32")
    if y.ndim > 1:
        y = np.mean(y, axis=1)
    if sr != 24000:
        y = librosa.resample(y, orig_sr=sr, target_sr=24000)
        sr = 24000

    intervals = librosa.effects.split(y, top_db=25, frame_length=1024, hop_length=256)
    if len(intervals) > 0:
        pause = np.zeros(int(0.06 * sr), dtype=np.float32)
        chunks = []
        total = 0
        max_samples = int(14.0 * sr)
        for s_i, e_i in intervals:
            seg = y[s_i:e_i]
            if len(seg) < int(0.08 * sr):
                continue
            chunks.append(seg)
            chunks.append(pause)
            total += len(seg) + len(pause)
            if total >= max_samples:
                break
        if chunks:
            y = np.concatenate(chunks)[:max_samples]

    peak = float(np.max(np.abs(y))) if len(y) else 0.0
    if peak > 1e-4:
        y = (y / peak * 0.89).astype(np.float32)

    sf.write(str(out_path), y, 24000, subtype="PCM_16", format="WAV")
    return out_path


def _get_xtts_model():
    """Lazy-load XTTS-v2 neural zero-shot voice cloning model onto GPU."""
    global _xtts_model, _xtts_load_failed
    if _xtts_model is not None:
        return _xtts_model
    if _xtts_load_failed:
        return None

    with _xtts_lock:
        if _xtts_model is not None:
            return _xtts_model
        if _xtts_load_failed:
            return None
        try:
            try:
                from TTS.api import TTS
            except ModuleNotFoundError:
                print("[LocalTTS] Installing neural voice cloning engine (coqui-tts, cutlet, fugashi, unidic-lite)...", flush=True)
                subprocess.run(
                    [sys.executable, "-m", "pip", "install", "-q", "coqui-tts", "cutlet", "fugashi", "unidic-lite"],
                    check=True,
                    timeout=300,
                )
                from TTS.api import TTS
            device = "cuda" if torch.cuda.is_available() else "cpu"
            print(f"[LocalTTS] Loading neural zero-shot voice cloning model (XTTS-v2) on {device}...", flush=True)
            tts_api = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
            _xtts_model = tts_api.synthesizer.tts_model
            print("[LocalTTS] XTTS-v2 neural voice cloning model ready.", flush=True)
            return _xtts_model
        except Exception as e:
            print(f"[WARN] XTTS-v2 load skipped (using fallback local TTS): {e}", flush=True)
            _xtts_load_failed = True
            return None


def _get_xtts_speaker_latents(model, voice_name: str, sample_wav_bytes: bytes):
    """Extract and cache XTTS-v2 speaker conditioning latents for instant voice-cloned inference."""
    cache_key = f"{voice_name}:{len(sample_wav_bytes)}"
    if cache_key in _xtts_latent_cache:
        return _xtts_latent_cache[cache_key]

    ref_wav_path = _prepare_clean_speaker_wav(voice_name, sample_wav_bytes)
    gpt_cond_latent, speaker_embedding = model.get_conditioning_latents(
        audio_path=[str(ref_wav_path)],
        gpt_cond_len=12,
        max_ref_length=15,
    )
    _xtts_latent_cache[cache_key] = (gpt_cond_latent, speaker_embedding)
    return gpt_cond_latent, speaker_embedding


_PS_WORKER_SCRIPT = r"""
Add-Type -AssemblyName System.Speech

$cat = New-Object -ComObject SAPI.SpObjectTokenCategory
$cat.SetId("HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech_OneCore\Voices", $false)
$tokens = @{}
foreach ($t in $cat.EnumerateTokens()) {
    $desc = $t.GetDescription()
    if ($desc -match "Ichiro") { $tokens["Ichiro"] = $t }
    elseif ($desc -match "Ayumi") { $tokens["Ayumi"] = $t }
    elseif ($desc -match "Sayaka") { $tokens["Sayaka"] = $t }
    elseif ($desc -match "Haruka") { $tokens["Haruka"] = $t }
}

$spVoice = New-Object -ComObject SAPI.SpVoice
$sysSynth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$sysSynth.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::NotSet, [System.Speech.Synthesis.VoiceAge]::NotSet, 0, [System.Globalization.CultureInfo]::GetCultureInfo("ja-JP"))

while ($true) {
    $line = [Console]::In.ReadLine()
    if ($null -eq $line) { break }
    if ($line -eq "EXIT") { break }
    try {
        $req = $line | ConvertFrom-Json
        $text = [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($req.text_b64))
        $vname = $req.voice
        $rate = [int]$req.rate
        $outPath = $req.out_path
        $wroteOk = $false

        if ($tokens.ContainsKey($vname)) {
            try {
                $spVoice.Voice = $tokens[$vname]
                $spVoice.Rate = $rate
                $fs = New-Object -ComObject SAPI.SpFileStream
                $fs.Open($outPath, 3, $false)
                $spVoice.AudioOutputStream = $fs
                [void]$spVoice.Speak($text)
                $fs.Close()
                if ((Test-Path $outPath) -and ((Get-Item $outPath).Length -gt 200)) {
                    $wroteOk = $true
                }
            } catch {}
        }

        if (-not $wroteOk) {
            if ($tokens.Count -gt 0) {
                $firstToken = ($tokens.Values | Select-Object -First 1)
                $spVoice.Voice = $firstToken
            }
            $spVoice.Rate = $rate
            $fs = New-Object -ComObject SAPI.SpFileStream
            $fs.Open($outPath, 3, $false)
            $spVoice.AudioOutputStream = $fs
            [void]$spVoice.Speak($text)
            $fs.Close()
        }

        [Console]::Out.WriteLine("OK")
        [Console]::Out.Flush()
    } catch {
        [Console]::Out.WriteLine("ERR:" + $_.Exception.Message)
        [Console]::Out.Flush()
    }
}
"""


def _get_ps_worker() -> subprocess.Popen:
    global _ps_proc
    if _ps_proc is not None and _ps_proc.poll() is None:
        return _ps_proc
    encoded = base64.b64encode(_PS_WORKER_SCRIPT.encode("utf-16le")).decode("ascii")
    _ps_proc = subprocess.Popen(
        ["powershell", "-NoProfile", "-EncodedCommand", encoded],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000),
    )
    return _ps_proc


def _estimate_median_f0(y: np.ndarray, sr: int) -> float:
    y_act = y[np.abs(y) > 0.02]
    if len(y_act) < 2048:
        return 140.0
    if len(y_act) > sr * 10:
        y_act = y_act[: sr * 10]
    f0 = librosa.yin(y_act, fmin=65, fmax=380, sr=sr)
    valid = f0[(f0 > 68) & (f0 < 360)]
    if len(valid) == 0:
        return 140.0
    return float(np.median(valid))


def get_speaker_profile(voice_name: str, sample_wav_bytes: bytes | None) -> dict:
    """Extract target speaker's median F0 pitch and gender profile."""
    cache_key = f"{voice_name}:{len(sample_wav_bytes) if sample_wav_bytes else 0}"
    if cache_key in _profile_cache:
        return _profile_cache[cache_key]

    if not sample_wav_bytes:
        prof = {"base_voice": "Ichiro", "target_f0": None}
        _profile_cache[cache_key] = prof
        return prof

    y, sr = sf.read(io.BytesIO(sample_wav_bytes), dtype="float32")
    if y.ndim > 1:
        y = np.mean(y, axis=1)
    if sr != 24000:
        y = librosa.resample(y, orig_sr=sr, target_sr=24000)
        sr = 24000

    target_f0 = _estimate_median_f0(y, sr)
    if target_f0 < 175.0:
        base_voice = "Ichiro"
    elif target_f0 < 235.0:
        base_voice = "Sayaka"
    else:
        base_voice = "Ayumi"

    prof = {
        "base_voice": base_voice,
        "target_f0": target_f0,
    }
    _profile_cache[cache_key] = prof
    return prof


def synthesize_local_cloned_tts(
    text: str,
    voice_name: str,
    sample_wav_bytes: bytes | None = None,
    speed: float | None = None,
) -> bytes:
    """
    Synthesize Japanese speech locally using neural zero-shot voice cloning (XTTS-v2 on GPU)
    when a reference voice sample is available.
    Returns 24kHz 16-bit PCM WAV bytes.
    """
    if sample_wav_bytes:
        xtts_model = _get_xtts_model()
        if xtts_model is not None:
            try:
                with _xtts_lock:
                    gpt_cond_latent, speaker_embedding = _get_xtts_speaker_latents(
                        xtts_model, voice_name, sample_wav_bytes
                    )
                    spd = float(np.clip(speed if speed is not None else 1.0, 0.6, 1.8))
                    out = xtts_model.inference(
                        text=text,
                        language="ja",
                        gpt_cond_latent=gpt_cond_latent,
                        speaker_embedding=speaker_embedding,
                        temperature=0.65,
                        length_penalty=1.0,
                        repetition_penalty=5.0,
                        top_k=50,
                        top_p=0.85,
                        speed=spd,
                    )
                wav_arr = np.asarray(out["wav"], dtype=np.float32)
                peak = float(np.max(np.abs(wav_arr))) if len(wav_arr) else 0.0
                if peak > 1e-4:
                    wav_arr = (wav_arr / peak * 0.89).astype(np.float32)
                out_buf = io.BytesIO()
                sf.write(out_buf, wav_arr, 24000, subtype="PCM_16", format="WAV")
                return out_buf.getvalue()
            except Exception as e:
                print(f"[WARN] XTTS-v2 synthesis error, falling back to clean OneCore TTS: {e}", flush=True)

    # Clean OneCore fallback (no phase-vocoder or STFT vocoder distortion)
    prof = get_speaker_profile(voice_name, sample_wav_bytes)
    base_voice = prof["base_voice"]

    sapi_rate = 1
    if speed is not None and speed != 1.0:
        sapi_rate = int(np.clip(round((speed - 1.0) * 6 + 1), -5, 7))

    text_b64 = base64.b64encode(text.encode("utf-8")).decode("ascii")
    _BASE_TMP_DIR.mkdir(parents=True, exist_ok=True)
    tmp_wav = str(_BASE_TMP_DIR / f"local_tts_{int(time.time() * 1000)}_{os.getpid()}.wav")
    try:
        with _worker_lock:
            proc = _get_ps_worker()
            req = json.dumps(
                {"text_b64": text_b64, "voice": base_voice, "rate": sapi_rate, "out_path": tmp_wav},
                ensure_ascii=True,
            )
            assert proc.stdin is not None and proc.stdout is not None
            proc.stdin.write(req + "\n")
            proc.stdin.flush()
            resp_line = proc.stdout.readline().strip()
            if not resp_line.startswith("OK"):
                raise RuntimeError(f"Local OneCore TTS failed: {resp_line}")

        y, sr = sf.read(tmp_wav, dtype="float32")
        if y.ndim > 1:
            y = np.mean(y, axis=1)
        if sr != 24000:
            y = librosa.resample(y, orig_sr=sr, target_sr=24000)
            sr = 24000

        non_silent = np.where(np.abs(y) > 0.008)[0]
        if len(non_silent) > 100:
            pad = int(0.04 * sr)
            s_i = max(0, int(non_silent[0]) - pad)
            e_i = min(len(y), int(non_silent[-1]) + pad)
            y = y[s_i:e_i]

        peak = float(np.max(np.abs(y))) if len(y) else 0.0
        if peak > 1e-4:
            y = (y / peak * 0.88).astype(np.float32)

        out_buf = io.BytesIO()
        sf.write(out_buf, y, 24000, subtype="PCM_16", format="WAV")
        return out_buf.getvalue()
    finally:
        if os.path.exists(tmp_wav):
            try:
                os.remove(tmp_wav)
            except Exception:
                pass


def transcribe_audio_local_sapi(wav_path: str | Path) -> str:
    """Offline Japanese Speech-to-Text fallback using Windows System.Speech.Recognition (ja-JP)."""
    ps_script = f"""
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Speech
$culture = New-Object System.Globalization.CultureInfo("ja-JP")
$rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine($culture)
$rec.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
$rec.SetInputToWaveFile("{str(Path(wav_path).resolve())}")
$res = $rec.Recognize()
$rec.Dispose()
if ($null -ne $res) {{
    [Console]::Out.WriteLine($res.Text)
}}
"""
    encoded = base64.b64encode(ps_script.encode("utf-16le")).decode("ascii")
    cp = subprocess.run(
        ["powershell", "-NoProfile", "-EncodedCommand", encoded],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=15,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000),
    )
    return (cp.stdout or "").strip()
