/**
 * HandsFreeVAD - Real-time browser Voice Activity Detection (VAD) + Barge-in (割り込み)
 * - Captures 16kHz mono PCM WAV with 400ms pre-roll buffer so first syllables are never clipped.
 * - Adaptive ambient noise floor tracking for both quiet rooms and noisy exhibition venues.
 * - Echo-aware barge-in detection: interrupts AI speech cleanly when user talks over it.
 */
(function (global) {
  "use strict";

  function downsampleTo16k(float32Buffer, origSampleRate) {
    const targetRate = 16000;
    if (origSampleRate === targetRate) return float32Buffer;
    const ratio = origSampleRate / targetRate;
    const newLen = Math.max(1, Math.round(float32Buffer.length / ratio));
    const result = new Float32Array(newLen);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < float32Buffer.length; i++) {
        accum += float32Buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  function encodeWav16k(chunks, origSampleRate) {
    let totalLen = 0;
    for (let i = 0; i < chunks.length; i++) totalLen += chunks[i].length;
    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      merged.set(chunks[i], offset);
      offset += chunks[i].length;
    }
    const samples = downsampleTo16k(merged, origSampleRate);
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    function writeStr(pos, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
    }

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, 16000, true);
    view.setUint32(28, 16000 * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let p = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(p, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      p += 2;
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  const NOISE_GATE_PRESETS = {
    1: { baseStart: 0.011, aiStart: 0.032, floorMul: 2.0,  aiMul: 3.4, stopBase: 0.008,  stopMul: 1.45, onsetHold: 75,  maxFloor: 0.032 },
    2: { baseStart: 0.014, aiStart: 0.038, floorMul: 2.25, aiMul: 3.8, stopBase: 0.0095, stopMul: 1.55, onsetHold: 80,  maxFloor: 0.035 },
    3: { baseStart: 0.017, aiStart: 0.044, floorMul: 2.5,  aiMul: 4.2, stopBase: 0.011,  stopMul: 1.65, onsetHold: 85,  maxFloor: 0.040 },
    4: { baseStart: 0.028, aiStart: 0.064, floorMul: 3.1,  aiMul: 4.8, stopBase: 0.018,  stopMul: 1.9,  onsetHold: 115, maxFloor: 0.055 },
    5: { baseStart: 0.045, aiStart: 0.088, floorMul: 3.8,  aiMul: 5.5, stopBase: 0.028,  stopMul: 2.2,  onsetHold: 140, maxFloor: 0.075 },
  };

  class HandsFreeVAD {
    constructor(opts) {
      this.opts = Object.assign(
        {
          isAiSpeaking: () => false,
          onBargeIn: () => {},
          onListeningChange: () => {},
          onLevel: () => {},
          onSpeechEnd: () => {},
          onError: () => {},
          silenceMs: 680,
          minSpeechMs: 280,
          maxSpeechMs: 15000,
          bargeInHoldMs: 220,
          preRollMs: 420,
          noiseGateLevel: 3,
        },
        opts || {}
      );
      this.noiseGateLevel = this._clampGate(this.opts.noiseGateLevel);
      this.active = false;
      this.stream = null;
      this.audioCtx = null;
      this.sourceNode = null;
      this.processorNode = null;
      this.muteGain = null;

      this.noiseFloor = 0.012;
      this.isSpeaking = false;
      this.speechChunks = [];
      this.preRollChunks = [];
      this.preRollMaxChunks = 10;
      this.onsetMs = 0;
      this.speechMs = 0;
      this.silenceMs = 0;
      this.lastBargeInAt = 0;
    }

    _clampGate(level) {
      const n = Math.round(Number(level) || 3);
      return Math.max(1, Math.min(5, n));
    }

    setNoiseGateLevel(level) {
      this.noiseGateLevel = this._clampGate(level);
    }

    async start() {
      if (this.active) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.opts.onError("このブラウザはマイク入力に対応していません。");
        return false;
      }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        this.audioCtx = new AudioCtx();
        if (this.audioCtx.state === "suspended") {
          await this.audioCtx.resume();
        }
        this.sourceNode = this.audioCtx.createMediaStreamSource(this.stream);
        const bufSize = 2048;
        const frameMs = (bufSize / this.audioCtx.sampleRate) * 1000;
        this.preRollMaxChunks = Math.max(4, Math.ceil(this.opts.preRollMs / frameMs));

        this.processorNode = this.audioCtx.createScriptProcessor(bufSize, 1, 1);
        this.muteGain = this.audioCtx.createGain();
        this.muteGain.gain.value = 0;

        this.noiseFloor = 0.012;
        this.isSpeaking = false;
        this.speechChunks = [];
        this.preRollChunks = [];
        this.onsetMs = 0;
        this.speechMs = 0;
        this.silenceMs = 0;
        this.active = true;

        this.processorNode.onaudioprocess = (ev) => {
          if (!this.active) return;
          const input = ev.inputBuffer.getChannelData(0);
          const copy = new Float32Array(input.length);
          copy.set(input);

          let sumSq = 0;
          for (let i = 0; i < copy.length; i++) sumSq += copy[i] * copy[i];
          const rms = Math.sqrt(sumSq / copy.length);

          this._processFrame(copy, rms, frameMs);
        };

        this.sourceNode.connect(this.processorNode);
        this.processorNode.connect(this.muteGain);
        this.muteGain.connect(this.audioCtx.destination);
        return true;
      } catch (err) {
        this.stop();
        this.opts.onError("マイクの起動に失敗しました: " + (err && err.message ? err.message : err));
        return false;
      }
    }

    _processFrame(frame, rms, frameMs) {
      const aiSpeaking = Boolean(this.opts.isAiSpeaking());
      const gate = NOISE_GATE_PRESETS[this.noiseGateLevel] || NOISE_GATE_PRESETS[3];
      const startThr = aiSpeaking
        ? Math.max(gate.aiStart, this.noiseFloor * gate.aiMul)
        : Math.max(gate.baseStart, this.noiseFloor * gate.floorMul);
      const stopThr = Math.max(gate.stopBase, this.noiseFloor * gate.stopMul);

      this.opts.onLevel(rms, this.isSpeaking);

      if (!this.isSpeaking) {
        this.preRollChunks.push(frame);
        if (this.preRollChunks.length > this.preRollMaxChunks) {
          this.preRollChunks.shift();
        }

        if (rms >= startThr) {
          this.onsetMs += frameMs;
          const reqHold = aiSpeaking ? this.opts.bargeInHoldMs : gate.onsetHold;
          if (this.onsetMs >= reqHold) {
            // Trigger barge-in if AI is currently talking
            const now = Date.now();
            if (aiSpeaking && now - this.lastBargeInAt > 600) {
              this.lastBargeInAt = now;
              try {
                this.opts.onBargeIn();
              } catch (_) {}
            }
            this.isSpeaking = true;
            this.speechChunks = this.preRollChunks.slice();
            this.preRollChunks = [];
            this.speechMs = this.onsetMs;
            this.silenceMs = 0;
            this.onsetMs = 0;
            try {
              this.opts.onListeningChange(true);
            } catch (_) {}
          }
        } else {
          this.onsetMs = Math.max(0, this.onsetMs - frameMs * 0.5);
          // Adapt noise floor smoothly during quiet ambient audio
          if (!aiSpeaking && rms < startThr * 0.9) {
            this.noiseFloor = Math.max(0.004, Math.min(gate.maxFloor, this.noiseFloor * 0.96 + rms * 0.04));
          }
        }
        return;
      }

      // Currently capturing user speech
      this.speechChunks.push(frame);
      this.speechMs += frameMs;

      if (rms < stopThr) {
        this.silenceMs += frameMs;
      } else {
        this.silenceMs = 0;
      }

      if (this.silenceMs >= this.opts.silenceMs || this.speechMs >= this.opts.maxSpeechMs) {
        const captured = this.speechChunks;
        const durMs = this.speechMs - this.silenceMs;
        this.isSpeaking = false;
        this.speechChunks = [];
        this.speechMs = 0;
        this.silenceMs = 0;
        this.onsetMs = 0;
        try {
          this.opts.onListeningChange(false);
        } catch (_) {}

        if (durMs >= this.opts.minSpeechMs && captured.length > 0 && this.audioCtx) {
          const wavBlob = encodeWav16k(captured, this.audioCtx.sampleRate);
          try {
            this.opts.onSpeechEnd(wavBlob);
          } catch (_) {}
        }
      }
    }

    stop() {
      const wasSpeaking = this.isSpeaking;
      this.active = false;
      this.isSpeaking = false;
      this.speechChunks = [];
      this.preRollChunks = [];
      if (wasSpeaking) {
        try {
          this.opts.onListeningChange(false);
        } catch (_) {}
      }
      if (this.processorNode) {
        try { this.processorNode.disconnect(); } catch (_) {}
        this.processorNode = null;
      }
      if (this.sourceNode) {
        try { this.sourceNode.disconnect(); } catch (_) {}
        this.sourceNode = null;
      }
      if (this.muteGain) {
        try { this.muteGain.disconnect(); } catch (_) {}
        this.muteGain = null;
      }
      if (this.audioCtx) {
        try { this.audioCtx.close(); } catch (_) {}
        this.audioCtx = null;
      }
      if (this.stream) {
        try { this.stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
        this.stream = null;
      }
    }
  }

  /**
   * 0ms ルールベース相槌ルーター
   * ユーザー発言の意図を瞬時に判定し、文脈に合う超短尺フィラーのみ選ぶ。
   * 挨拶・お礼・短文・確信が持てない発言では音声フィラーを鳴らさず無音のうなずき(silent_nod)を返す。
   */
  const GREETING_OR_SKIP_RE = /^(おはよう|おはよ|こんにちは|こんにちわ|こんばんは|こんばんわ|やあ|やっほー|ハロー|hello|hi|hey|バイバイ|ばいばい|またね|じゃあね|おやすみ|お疲れ|おつかれ|ありがとう|ありがと|サンキュー|ごめん|すみません|すいません|よろしく|ただいま|いってきます|はい|うん|ええ|いいえ|わかった|了解|りょうかい|オッケー|ok)[！!。．.\s〜ー]*$/i;
  const EMPATHY_RE = /(疲れ|つかれ|つらい|辛い|悲し|かなし|落ち込|失敗|ミスっ|ミスし|ヤバい|やばい|困っ|悩み|悩ん|嫌だ|いやだ|しんどい|最悪|怒られ|泣き|体調|病気|痛い|眠い|大変だっ|無理かも|きつい|ショック|凹む)/;
  const QUESTION_RE = /([？?]$|何|なに|なん|どう|どこ|いつ|だれ|誰|なぜ|なんで|どうして|どれ|どっち|教えて|知ってる|おすすめ|オススメ|紹介|説明|考えて|思う|かな[？?]?$|でしょ[う]?[？?]?$|ですか|ますか|の[？?]?$|っけ[？?]?$|って知っ|好きな|嫌いな|どんな|いくつ|いくら|何時|天気|予定)/;
  const CHAT_REPORT_RE = /(たよ|たんだ|てるよ|てた|らしい|みたい|だった|食べた|行った|買った|見た|聞いた|やった|したよ|なんだ|だよ|だね|じゃん|すごい|面白|おもしろ|楽しい|嬉しい|最高|マジで|めっちゃ|最近|昨日|今日|さっき)/;

  const MiraiFillerRouter = {
    classifyIntent(text) {
      const t = String(text || "").trim();
      if (!t || t.length <= 3) return "skip";
      if (GREETING_OR_SKIP_RE.test(t)) return "skip";
      // 短い挨拶が含まれていて質問でも報告でもない場合もスキップ
      if (t.length <= 10 && /(おはよう|こんにちは|こんばんは|ありがとう|ごめん|すみません|バイバイ|またね|おやすみ|よろしく)/.test(t) && !QUESTION_RE.test(t)) {
        return "skip";
      }
      if (EMPATHY_RE.test(t)) return "empathy";
      if (QUESTION_RE.test(t)) return "question";
      if (t.length >= 8 && CHAT_REPORT_RE.test(t)) return "chat";
      return "silent_nod";
    },

    pickReaction(userText, fillerClips, lastClipId) {
      const intent = this.classifyIntent(userText);
      if (intent === "skip" || intent === "silent_nod") {
        return { mode: "silent_nod", intent, clip: null };
      }
      const list = Array.isArray(fillerClips) ? fillerClips : [];
      const matching = list.filter((c) => c && c.url && c.category === intent);
      if (!matching.length) {
        return { mode: "silent_nod", intent, clip: null };
      }
      let pool = matching;
      if (matching.length > 1 && lastClipId) {
        const alt = matching.filter((c) => c.id !== lastClipId);
        if (alt.length) pool = alt;
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return { mode: "clip", intent, clip: chosen };
    },
  };

  global.HandsFreeVAD = HandsFreeVAD;
  global.MiraiFillerRouter = MiraiFillerRouter;
})(window);
