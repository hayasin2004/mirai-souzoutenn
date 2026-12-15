"""
Mirai Voice Studio 初回セットアップ用ヘルパー
Ditto TalkingHead の PyTorch チェックポイント (ditto_pytorch + ditto_cfg) のみを
HuggingFace から自動ダウンロードします（git-lfs 不要・中断レジューム対応）。
"""

import os
import sys
from pathlib import Path


def resolve_ditto_dir() -> Path:
    env_dir = os.getenv("DITTO_DIR", "").strip()
    if env_dir:
        return Path(env_dir).expanduser().resolve()
    here = Path(__file__).resolve().parent
    for cand in (here / "ditto-talkinghead", here.parent / "ditto-talkinghead"):
        if cand.exists():
            return cand
    return here / "ditto-talkinghead"


def main() -> int:
    ditto_dir = resolve_ditto_dir()
    ckpt_dir = ditto_dir / "checkpoints"
    cfg_file = ckpt_dir / "ditto_cfg" / "v0.4_hubert_cfg_pytorch.pkl"
    model_file = ckpt_dir / "ditto_pytorch" / "models" / "decoder.pth"

    if cfg_file.exists() and model_file.exists():
        print(f"[OK] Ditto モデルはすでに配置済みです: {ckpt_dir}")
        return 0

    print("[INFO] HuggingFace から Ditto TalkingHead (PyTorch版) モデルをダウンロードします...")
    print(f"[INFO] 保存先: {ckpt_dir}")
    print("[INFO] ※ 約 2〜3GB あります。回線速度によって数分かかります（中断しても再開できます）。")

    try:
        from huggingface_hub import snapshot_download
    except ImportError:
        print("[ERROR] huggingface-hub がインストールされていません。", file=sys.stderr)
        return 1

    ckpt_dir.mkdir(parents=True, exist_ok=True)
    snapshot_download(
        repo_id="digital-avatar/ditto-talkinghead",
        local_dir=str(ckpt_dir),
        allow_patterns=["ditto_cfg/*", "ditto_pytorch/*"],
    )

    if cfg_file.exists() and model_file.exists():
        print("[OK] Ditto モデルのダウンロードが完了しました！")
        return 0

    print("[WARN] ダウンロードは完了しましたが、想定ファイルが見つかりません。フォルダを確認してください。", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
