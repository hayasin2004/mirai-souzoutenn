"use strict";

const $ = (id) => document.getElementById(id);

const els = {
  // ナビ & バッジ
  tabChat: $("tab-chat"),
  tabTts: $("tab-tts"),
  tabInterview: $("tab-interview"),
  panelChat: $("panel-chat"),
  panelTts: $("panel-tts"),
  panelInterview: $("panel-interview"),
  modelBadge: $("model-badge"),
  geminiBadge: $("gemini-badge"),
  personaBtn: $("persona-btn"),

  // 共通コントロール
  voice: $("voice-select"),
  speed: $("speed-range"),
  speedValue: $("speed-value"),

  // チャット
  chatMessages: $("chat-messages"),
  chatInput: $("chat-input"),
  sendChatBtn: $("send-chat-btn"),
  micBtn: $("mic-btn"),
  autoSendVoiceToggle: $("auto-send-voice-toggle"),
  instantFillerToggle: $("instant-filler-toggle"),
  handsfreeBtn: $("handsfree-btn"),
  llmProviderSelect: $("llm-provider-select"),
  localModelSelect: $("local-model-select"),
  ttsProviderSelect: $("tts-provider-select"),
  enableTtsToggle: $("enable-tts-toggle"),
  enableAvatarVideoToggle: $("enable-avatar-video-toggle"),

  // アバター映像連携
  openAvatarWinBtn: $("open-avatar-win-btn"),
  popoutAvatarBtn: $("popout-avatar-btn"),
  toggleChatOnlyBtn: $("toggle-chat-only-btn"),
  avatarSourceSelect: $("avatar-source-select"),
  avatarUploadInput: $("avatar-upload-input"),
  mainAvatarImg: $("main-avatar-img"),
  mainAvatarIdleVideo: $("main-avatar-idle-video"),
  mainAvatarVideo: $("main-avatar-video"),
  avatarGenBadge: $("avatar-gen-badge"),

  // TTS読み上げ
  ttsText: $("tts-text"),
  charCount: $("char-count"),
  speakBtn: $("speak-btn"),

  // プレイヤー & 波形
  audio: $("audio"),
  canvas: $("visualizer"),
  nowPlaying: $("now-playing"),
  playBtn: $("play-btn"),
  seek: $("seek-range"),
  timeCurrent: $("time-current"),
  timeTotal: $("time-total"),
  download: $("download-link"),

  // 履歴
  historyList: $("history-list"),
  clearHistory: $("clear-history-btn"),

  // 人格モーダル & ペルソナ切替
  personaBtn: $("persona-btn"),
  personaSelect: $("persona-select"),
  deletePersonaBtn: $("delete-persona-btn"),
  dialog: $("persona-dialog"),
  closeDialogBtn: $("close-dialog-btn"),
  personaTextarea: $("persona-textarea"),
  savePersonaBtn: $("save-persona-btn"),
  dialogDeletePersonaBtn: $("dialog-delete-persona-btn"),
  openInterviewFromPersonaBtn: $("open-interview-from-persona-btn"),
  personaStatus: $("persona-status"),

  // 人格コピー作成インタビュアー
  ivTargetBadge: $("iv-target-badge"),
  ivTurnBadge: $("iv-turn-badge"),
  ivPhaseInterviewBtn: $("iv-phase-interview"),
  ivPhaseRoleplayBtn: $("iv-phase-roleplay"),
  ivResetBtn: $("iv-reset-btn"),
  ivChatSamples: $("iv-chat-samples"),
  ivMessages: $("iv-messages"),
  ivStartBtn: $("iv-start-btn"),
  ivMicBtn: $("iv-mic-btn"),
  ivInput: $("iv-input"),
  ivSendBtn: $("iv-send-btn"),
  ivCompileBtn: $("iv-compile-btn"),
  ivResultBox: $("iv-result-box"),
  ivResultChars: $("iv-result-chars"),
  ivResultTextarea: $("iv-result-textarea"),
  ivSaveStatus: $("iv-save-status"),
  ivCopyBtn: $("iv-copy-btn"),
  ivSaveBtn: $("iv-save-btn"),

  // 展示進行・エンディング & アンケート
  visitorTurnBadge: $("visitor-turn-badge"),
  endingTurnsSelect: $("ending-turns-select"),
  triggerEndingBtn: $("trigger-ending-btn"),
  openSurveyStatsBtn: $("open-survey-stats-btn"),
  miniSurveyTotal: $("mini-survey-total"),
  resetVisitorBtn: $("reset-visitor-btn"),
  noiseGateRange: $("noise-gate-range"),
  noiseGateLabel: $("noise-gate-label"),
  pttModeToggle: $("ptt-mode-toggle"),
  endingSurveyOverlay: $("ending-survey-overlay"),
  surveyEyebrow: $("survey-eyebrow"),
  surveyCloseBtn: $("survey-close-btn"),
  surveyQuestionTitle: $("survey-question-title"),
  surveyQuestionSub: $("survey-question-sub"),
  surveyChoiceGrid: $("survey-choice-grid"),
  voteEternalBtn: $("vote-eternal-btn"),
  voteNowBtn: $("vote-now-btn"),
  surveyStatsView: $("survey-stats-view"),
  surveyThanksBanner: $("survey-thanks-banner"),
  statsBarEternal: $("stats-bar-eternal"),
  statsBarNow: $("stats-bar-now"),
  statCardEternal: $("stat-card-eternal"),
  statCardNow: $("stat-card-now"),
  statEternalPct: $("stat-eternal-pct"),
  statEternalCount: $("stat-eternal-count"),
  statNowPct: $("stat-now-pct"),
  statNowCount: $("stat-now-count"),
  statTotalBadge: $("stat-total-badge"),
  surveyNextVisitorBtn: $("survey-next-visitor-btn"),
  surveyBackToVoteBtn: $("survey-back-to-vote-btn"),
  prepareExhibitionBtn: $("prepare-exhibition-btn"),
  surveyResetStatsBtn: $("survey-reset-stats-btn"),

  // 声管理モーダル
  manageVoicesBtn: $("manage-voices-btn"),
  voiceDialog: $("voice-dialog"),
  closeVoiceDialogBtn: $("close-voice-dialog-btn"),
  voiceManageList: $("voice-manage-list"),
  vtabUpload: $("vtab-upload"),
  vtabId: $("vtab-id"),
  formCloneAudio: $("form-clone-audio"),
  formLinkId: $("form-link-id"),
  cloneVoiceName: $("clone-voice-name"),
  cloneAudioFile: $("clone-audio-file"),
  cloneRefText: $("clone-ref-text"),
  cloneAvatarSelect: $("clone-avatar-select"),
  cloneAvatarFile: $("clone-avatar-file"),
  submitCloneBtn: $("submit-clone-btn"),
  cloneStatus: $("clone-status"),
  linkVoiceName: $("link-voice-name"),
  linkVoiceId: $("link-voice-id"),
  linkAvatarSelect: $("link-avatar-select"),
  linkAvatarFile: $("link-avatar-file"),
  submitLinkBtn: $("submit-link-btn"),
  linkStatus: $("link-status"),

  toast: $("toast"),
};

const MAX_HISTORY = 20;
const STORAGE_KEY = "mirai-voice:last-voice";
const LLM_PROVIDER_KEY = "mirai-voice:llm-provider";
const LLM_MODEL_KEY = "mirai-voice:local-model";
const TTS_PROVIDER_KEY = "mirai-voice:tts-provider";
const INSTANT_FILLER_KEY = "mirai-voice:instant-filler";

let maxLength = 1000;
let history = []; // { id, text, voice, url, filename, createdAt }
let chatHistory = []; // { role: "user" | "model", text: string }
let currentPersonaId = "taku";
let personasList = [];
let voicesList = [];
let avatarSourcesList = [];
let activeId = null;
let audioCtx = null;
let analyser = null;
let freqData = null;

/* ---------- ユーティリティ ---------- */

function formatTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function timestampForFile(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function setRangeFill(input) {
  const min = Number(input.min) || 0;
  const max = Number(input.max) || 1;
  const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--fill", `${pct}%`);
}

let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 6000);
}

function b64ToBlobUrl(b64, mimeType = "") {
  const resolvedMime = mimeType || (b64 && b64.startsWith("UklGR") ? "audio/wav" : "audio/mpeg");
  const byteChars = atob(b64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: resolvedMime });
  return URL.createObjectURL(blob);
}

/* ---------- 初期設定・ステータス ---------- */

async function loadConfig() {
  try {
    const res = await fetch("/api/config");
    const data = await res.json();
    els.modelBadge.textContent = `TTS: ${data.model}`;
    if (data.has_gemini_key) {
      els.geminiBadge.textContent = "Gemini: 準備完了";
      els.geminiBadge.className = "badge badge-ok";
    } else {
      els.geminiBadge.textContent = "Gemini: キー未設定";
      els.geminiBadge.className = "badge badge-warn";
    }
  } catch (e) {
    console.warn("Config load failed", e);
  }
}

async function loadVoices() {
  try {
    const res = await fetch("/api/voices");
    const data = await res.json();
    voicesList = data.voices || [];
    els.voice.innerHTML = "";
    if (!voicesList.length) {
      els.voice.innerHTML = '<option value="">声が未登録です</option>';
      showToast("声が登録されていません。先に python voice_clone.py clone ... で作成してください。");
      return;
    }
    for (const v of voicesList) {
      const opt = document.createElement("option");
      opt.value = v.name;
      opt.textContent = v.avatar ? `${v.name} (🖼️ ${v.avatar})` : v.name;
      els.voice.append(opt);
    }
    const last = localStorage.getItem(STORAGE_KEY);
    if (last && voicesList.some((v) => v.name === last)) els.voice.value = last;
    await syncAvatarWithVoice(els.voice.value, { silent: true });
  } catch (e) {
    els.voice.innerHTML = '<option value="">読み込み失敗</option>';
    showToast("声の一覧を取得できませんでした。サーバーが起動しているか確認してください。");
  }
}

async function syncAvatarWithVoice(voiceName, { silent = false } = {}) {
  if (!voiceName) return;
  const v = voicesList.find((x) => x.name === voiceName);
  if (!v || !v.avatar) return;
  if (els.avatarSourceSelect && els.avatarSourceSelect.value === v.avatar) {
    return;
  }
  try {
    const res = await fetch("/api/avatar/sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: v.avatar }),
    });
    const data = await res.json();
    if (res.ok && data.current_source) {
      if (els.avatarSourceSelect) els.avatarSourceSelect.value = data.current_source;
      if (els.mainAvatarImg) {
        els.mainAvatarImg.src = `/avatars/${encodeURIComponent(data.current_source)}`;
      }
      setMainIdleVideo(data.idle_video_urls || data.idle_video_url || null, data.listen_video_url || null);
      if (avatarBC && data.state) {
        avatarBC.postMessage({ type: "state_update", state: data.state });
      }
      refreshFillerClips({ trigger: true });
      if (!silent) {
        showToast(`声「${voiceName}」に合わせて画像「${data.current_source}」に切り替えました`);
      }
    }
  } catch (e) {
    console.warn("声に紐づく画像の切り替え失敗:", e);
  }
}

/* ---------- タブ切り替え ---------- */

function switchTab(targetBtn, targetPanel) {
  const tabs = [
    { btn: els.tabChat, panel: els.panelChat },
    { btn: els.tabTts, panel: els.panelTts },
    { btn: els.tabInterview, panel: els.panelInterview },
  ];
  for (const t of tabs) {
    if (!t.btn || !t.panel) continue;
    const isTarget = t.btn === targetBtn;
    t.btn.classList.toggle("is-active", isTarget);
    t.btn.setAttribute("aria-selected", String(isTarget));
    t.panel.classList.toggle("is-hidden", !isTarget);
  }
}

els.tabChat.addEventListener("click", () => {
  switchTab(els.tabChat, els.panelChat);
  els.chatInput.focus();
});

els.tabTts.addEventListener("click", () => {
  switchTab(els.tabTts, els.panelTts);
  els.ttsText.focus();
});

if (els.tabInterview) {
  els.tabInterview.addEventListener("click", () => {
    switchTab(els.tabInterview, els.panelInterview);
    updateInterviewTargetBadge();
    if (els.ivInput) els.ivInput.focus();
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


/* ---------- オーディオキュー管理（ストリーミング連続再生） ---------- */

class AudioQueuePlayer {
  constructor() {
    this.queue = [];
    this.isPlaying = false;
    this.currentAudio = null;
    this.onStateChange = null;
  }

  enqueue(item) {
    this.queue.push(item);
    if (!this.isPlaying) {
      this.playNext();
    }
  }

  clear() {
    this.queue = [];
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    this.isPlaying = false;
  }

  playNext() {
    if (this.queue.length === 0) {
      this.isPlaying = false;
      this.currentAudio = null;
      if (this.onStateChange) this.onStateChange(false, null);
      return;
    }

    this.isPlaying = true;
    const current = this.queue.shift();
    if (this.onStateChange) this.onStateChange(true, current);

    const audio = new Audio(current.url);
    this.currentAudio = audio;
    audio.onended = () => {
      this.playNext();
    };
    audio.onerror = (e) => {
      console.warn("セグメント再生エラー:", e);
      this.playNext();
    };
    audio.play().catch((err) => {
      console.warn("自動再生エラー:", err);
      this.playNext();
    });
  }

  playAll(items) {
    this.clear();
    for (const it of items) {
      this.queue.push(it);
    }
    this.playNext();
  }
}

const audioQueue = new AudioQueuePlayer();

audioQueue.onStateChange = (playing, current) => {
  if (playing && current) {
    els.nowPlaying.textContent = `市川 拓（たく）: ${current.text}`;
  } else {
    els.nowPlaying.textContent = "待機中";
  }
};

/* ---------- アバター映像（Ditto TalkingHead）連携 & 別画面制御 ---------- */

let avatarWinRef = null;
let lastAvatarAliveAt = 0;
const avatarBC = ("BroadcastChannel" in window) ? new BroadcastChannel("mirai_avatar_channel") : null;

function isAvatarWinOpen() {
  return Boolean((avatarWinRef && !avatarWinRef.closed) || (Date.now() - lastAvatarAliveAt < 4500));
}

function openAvatarWindow() {
  const w = 960;
  const h = 720;
  const left = Math.max(0, (window.screen.width - w) / 2);
  const top = Math.max(0, (window.screen.height - h) / 2);
  avatarWinRef = window.open(
    "/avatar",
    "MiraiAvatarScreen",
    `width=${w},height=${h},left=${left},top=${top},resizable=yes`
  );
  if (avatarWinRef) {
    avatarWinRef.focus();
    showToast("🎬 映像出力画面を別ウィンドウで開きました！");
  } else {
    showToast("ポップアップがブロックされました。ブラウザの許可設定を確認するか /avatar を別タブで開いてください。");
  }
}

if (els.openAvatarWinBtn) els.openAvatarWinBtn.addEventListener("click", openAvatarWindow);
if (els.popoutAvatarBtn) els.popoutAvatarBtn.addEventListener("click", openAvatarWindow);

function setChatOnlyMode(enabled) {
  document.body.classList.toggle("chat-only-mode", enabled);
  if (els.toggleChatOnlyBtn) {
    els.toggleChatOnlyBtn.textContent = enabled ? "📐 通常レイアウトに戻す" : "💬 チャットのみ表示";
    els.toggleChatOnlyBtn.style.borderColor = enabled ? "var(--accent-1)" : "";
  }
}

if (els.toggleChatOnlyBtn) {
  els.toggleChatOnlyBtn.addEventListener("click", () => {
    const next = !document.body.classList.contains("chat-only-mode");
    setChatOnlyMode(next);
  });
}

if (window.location.pathname === "/chat" || new URLSearchParams(window.location.search).get("mode") === "chat") {
  setChatOnlyMode(true);
}

let currentMainIdleUrl = "";
let mainIdlePlaylist = [];
let mainIdleIdx = 0;
let mainListenVideoUrl = "";
let isMainListening = false;

let mainFillerClips = [];
let lastFillerId = "";
let fillerPollTimer = null;
let activeChatAbortController = null;
let chatTurnSeq = 0;

function pickNextMainIdleIndex() {
  if (mainIdlePlaylist.length <= 1) return 0;
  const candidates = [];
  for (let i = 0; i < mainIdlePlaylist.length; i++) {
    if (i !== mainIdleIdx) candidates.push(i);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function playMainIdleIndex(idx) {
  if (!els.mainAvatarIdleVideo || !mainIdlePlaylist.length) return;
  if (isMainListening && mainListenVideoUrl) return;
  mainIdleIdx = idx % mainIdlePlaylist.length;
  const targetUrl = mainIdlePlaylist[mainIdleIdx];
  currentMainIdleUrl = targetUrl;
  els.mainAvatarIdleVideo.loop = (mainIdlePlaylist.length === 1);
  els.mainAvatarIdleVideo.src = targetUrl;
  els.mainAvatarIdleVideo.onloadeddata = () => {
    els.mainAvatarIdleVideo.style.display = "block";
    els.mainAvatarIdleVideo.play().catch(() => { });
  };
  els.mainAvatarIdleVideo.play().catch(() => { });
}

function setMainListeningMode(listening) {
  const next = Boolean(listening);
  if (isMainListening === next) return;
  isMainListening = next;
  if (avatarBC) {
    avatarBC.postMessage({ type: "listening_state", listening: next });
  }
  if (!els.mainAvatarIdleVideo) return;
  if (next && mainListenVideoUrl) {
    els.mainAvatarIdleVideo.loop = true;
    els.mainAvatarIdleVideo.src = mainListenVideoUrl;
    els.mainAvatarIdleVideo.style.display = "block";
    els.mainAvatarIdleVideo.play().catch(() => { });
  } else if (!next && mainIdlePlaylist.length > 0) {
    playMainIdleIndex(mainIdleIdx);
  }
}

if (els.mainAvatarIdleVideo) {
  els.mainAvatarIdleVideo.addEventListener("ended", () => {
    if (isMainListening) return;
    if (mainIdlePlaylist.length > 1) {
      playMainIdleIndex(pickNextMainIdleIndex());
    }
  });
}

function setMainIdleVideo(idleUrlsOrSingle, listenUrl = undefined) {
  if (listenUrl !== undefined) {
    mainListenVideoUrl = listenUrl || "";
  }
  if (!els.mainAvatarIdleVideo) return;
  const list = Array.isArray(idleUrlsOrSingle)
    ? idleUrlsOrSingle.filter(Boolean)
    : (idleUrlsOrSingle ? [idleUrlsOrSingle] : []);
  if (!list.length) {
    mainIdlePlaylist = [];
    currentMainIdleUrl = "";
    els.mainAvatarIdleVideo.style.display = "none";
    els.mainAvatarIdleVideo.removeAttribute("src");
    return;
  }
  const sameList = list.length === mainIdlePlaylist.length && list.every((u, i) => u === mainIdlePlaylist[i]);
  mainIdlePlaylist = list;
  if (isMainListening && mainListenVideoUrl) return;
  els.mainAvatarIdleVideo.loop = (mainIdlePlaylist.length === 1);
  if (sameList && els.mainAvatarIdleVideo.style.display === "block") {
    if (els.mainAvatarIdleVideo.paused) els.mainAvatarIdleVideo.play().catch(() => { });
    return;
  }
  if (currentMainIdleUrl && mainIdlePlaylist.includes(currentMainIdleUrl) && els.mainAvatarIdleVideo.style.display === "block") {
    mainIdleIdx = mainIdlePlaylist.indexOf(currentMainIdleUrl);
    return;
  }
  playMainIdleIndex(0);
}

async function refreshFillerClips({ trigger = true } = {}) {
  const voice = els.voice ? els.voice.value : "";
  const source = els.avatarSourceSelect ? els.avatarSourceSelect.value : "";
  const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";
  if (!voice) return;
  try {
    const q = new URLSearchParams({
      voice,
      source,
      tts_provider: ttsProvider,
      trigger: trigger ? "1" : "0",
    });
    const res = await fetch(`/api/avatar/fillers?${q.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    mainFillerClips = data.fillers || [];
    clearTimeout(fillerPollTimer);
    if (data.generating && mainFillerClips.length < 5) {
      fillerPollTimer = setTimeout(() => refreshFillerClips({ trigger: false }), 3500);
    }
  } catch (_) { }
}

function playInstantFiller(userMessage) {
  if (els.instantFillerToggle && !els.instantFillerToggle.checked) return "";
  if (!mainFillerClips.length) {
    refreshFillerClips({ trigger: true });
    setMainListeningMode(true);
    return "";
  }
  const router = window.MiraiFillerRouter;
  const pick = router
    ? router.pickReaction(userMessage, mainFillerClips, lastFillerId)
    : { mode: "silent_nod", clip: null };

  if (pick.mode !== "clip" || !pick.clip || !pick.clip.url) {
    // 挨拶・短文・確信が低いときは声を出さず、無音のうなずきモーションだけで待つ
    setMainListeningMode(true);
    return "";
  }
  lastFillerId = pick.clip.id || "";
  setMainListeningMode(false);
  playMainPreviewVideo(pick.clip.url);
  if (avatarBC) {
    avatarBC.postMessage({ type: "play_filler", url: pick.clip.url });
  }
  return pick.clip.text || "";
}

async function pollIdleVideoIfReady() {
  if (mainIdlePlaylist.length >= 3 && mainListenVideoUrl) return;
  try {
    const res = await fetch("/api/avatar/state");
    if (!res.ok) return;
    const st = await res.json();
    if (st.idle_video_urls && st.idle_video_urls.length) {
      setMainIdleVideo(st.idle_video_urls, st.listen_video_url || "");
    } else if (st.idle_video_url) {
      setMainIdleVideo(st.idle_video_url, st.listen_video_url || "");
    }
  } catch (_) { }
}
setInterval(pollIdleVideoIfReady, 2500);

function populateVoiceAvatarSelects(sources) {
  for (const sel of [els.cloneAvatarSelect, els.linkAvatarSelect]) {
    if (!sel) continue;
    const prev = sel.value;
    sel.innerHTML = '<option value="">（指定なし / 現在の画像）</option>';
    for (const s of sources) {
      const opt = document.createElement("option");
      opt.value = s.filename;
      opt.textContent = s.filename;
      sel.appendChild(opt);
    }
    if (prev && sources.some((s) => s.filename === prev)) {
      sel.value = prev;
    }
  }
}

async function loadAvatarSources() {
  if (!els.avatarSourceSelect) return;
  try {
    const res = await fetch("/api/avatar/sources");
    if (!res.ok) return;
    const data = await res.json();
    avatarSourcesList = data.sources || [];
    els.avatarSourceSelect.innerHTML = "";
    for (const s of avatarSourcesList) {
      const opt = document.createElement("option");
      opt.value = s.filename;
      opt.textContent = s.filename;
      els.avatarSourceSelect.appendChild(opt);
    }
    populateVoiceAvatarSelects(avatarSourcesList);
    if (data.current_source) {
      els.avatarSourceSelect.value = data.current_source;
      if (els.mainAvatarImg) {
        els.mainAvatarImg.src = `/avatars/${encodeURIComponent(data.current_source)}`;
      }
      setMainIdleVideo(data.idle_video_urls || data.idle_video_url || null, data.listen_video_url || "");
      refreshFillerClips({ trigger: true });
    }
  } catch (e) {
    console.warn("アバター画像一覧の取得失敗:", e);
  }
}

if (els.avatarSourceSelect) {
  els.avatarSourceSelect.addEventListener("change", async () => {
    const filename = els.avatarSourceSelect.value;
    if (!filename) return;
    try {
      const res = await fetch("/api/avatar/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename }),
      });
      const data = await res.json();
      if (res.ok && data.current_source) {
        if (els.mainAvatarImg) {
          els.mainAvatarImg.src = `/avatars/${encodeURIComponent(data.current_source)}`;
        }
        setMainIdleVideo(data.idle_video_urls || data.idle_video_url || null, data.listen_video_url || "");
        refreshFillerClips({ trigger: true });
        if (avatarBC && data.state) {
          avatarBC.postMessage({ type: "state_update", state: data.state });
        }
        showToast(`アバターの顔を「${data.current_source}」に変更しました`);
      }
    } catch (e) {
      showToast("顔画像の変更に失敗しました");
    }
  });
}

if (els.avatarUploadInput) {
  els.avatarUploadInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/avatar/sources", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        await loadAvatarSources();
        if (avatarBC && data.state) {
          avatarBC.postMessage({ type: "state_update", state: data.state });
        }
        showToast(`顔画像「${data.current_source}」をアップロードしました！`);
      } else {
        showToast(data.error || "アップロード失敗");
      }
    } catch (err) {
      showToast("アップロードエラー: " + err.message);
    }
  });
}

if (avatarBC) {
  avatarBC.onmessage = (ev) => {
    const msg = ev.data || {};
    if (msg.type === "avatar_alive") {
      lastAvatarAliveAt = Date.now();
      if (els.mainAvatarVideo) els.mainAvatarVideo.muted = true;
    } else if (msg.type === "avatar_closed") {
      lastAvatarAliveAt = 0;
    } else if (msg.type === "source_changed" && msg.filename) {
      loadAvatarSources();
    } else if (msg.type === "avatar_chat_sync" && msg.userText && msg.replyText) {
      appendChatBubble("user", msg.userText);
      appendChatBubble("model", msg.replyText);
      chatHistory.push({ role: "user", text: msg.userText });
      chatHistory.push({ role: "model", text: msg.replyText });
      handleVisitorTurnCompleted({ waitPlayback: true });
    } else if (msg.type === "survey_updated" && msg.stats) {
      renderSurveyStats(msg.stats, msg.pickedChoice || null, { showThanks: Boolean(msg.pickedChoice) });
      if (msg.openOverlay) {
        openSurveyOverlay("stats", msg.pickedChoice || null);
      }
    } else if (msg.type === "visitor_reset") {
      resetVisitorSession({ broadcast: false });
    } else if (msg.type === "ending_trigger_req") {
      startEndingSequence();
    } else if (msg.type === "exhibit_clip" && msg.video_url) {
      playMainPreviewVideo(msg.video_url);
    }
  };
  try { avatarBC.postMessage({ type: "avatar_ping" }); } catch (_) { }
}

const mainVideoQueue = [];
let isPlayingMainVideo = false;

function _startMainPreviewVideo(videoUrl) {
  if (!els.mainAvatarVideo) return;
  setMainListeningMode(false);
  isPlayingMainVideo = true;
  els.mainAvatarVideo.style.opacity = "0";
  els.mainAvatarVideo.src = videoUrl + "?t=" + Date.now();
  // 別ウィンドウで映像画面が開いている場合、またはチャットのみモード時は、二重音声を防ぐためメイン画面側をミュート
  const muteLocal = isAvatarWinOpen() || document.body.classList.contains("chat-only-mode");
  els.mainAvatarVideo.muted = muteLocal;
  els.mainAvatarVideo.onloadeddata = () => {
    els.mainAvatarVideo.style.opacity = "1";
    els.mainAvatarVideo.style.pointerEvents = "auto";
  };
  els.mainAvatarVideo.play().then(() => {
    els.mainAvatarVideo.style.opacity = "1";
    els.mainAvatarVideo.style.pointerEvents = "auto";
  }).catch((err) => {
    console.warn("プレビュー動画再生失敗:", err);
    isPlayingMainVideo = false;
  });
}

function playMainPreviewVideo(videoUrl) {
  if (!els.mainAvatarVideo || !videoUrl) return;
  if (isPlayingMainVideo) {
    mainVideoQueue.push(videoUrl);
    return;
  }
  _startMainPreviewVideo(videoUrl);
}

function bargeInStopAll() {
  chatTurnSeq += 1;
  if (activeChatAbortController) {
    try { activeChatAbortController.abort(); } catch (_) { }
    activeChatAbortController = null;
  }
  mainVideoQueue.length = 0;
  isPlayingMainVideo = false;
  if (els.mainAvatarVideo) {
    try { els.mainAvatarVideo.pause(); } catch (_) { }
    els.mainAvatarVideo.style.opacity = "0";
    els.mainAvatarVideo.style.pointerEvents = "none";
    els.mainAvatarVideo.removeAttribute("src");
  }
  if (els.audio && !els.audio.paused) {
    try { els.audio.pause(); } catch (_) { }
  }
  if (typeof audioQueue !== "undefined" && audioQueue && typeof audioQueue.clear === "function") {
    audioQueue.clear();
  }
  if (avatarBC) {
    avatarBC.postMessage({ type: "barge_in" });
  }
  if (els.avatarGenBadge) els.avatarGenBadge.style.display = "none";
  setChatLoading(false);
}

function notifyVideoPlayed(videoUrl) {
  if (!videoUrl || !videoUrl.includes("/videos/talk_")) return;
  fetch("/api/avatar/video_played", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ video_url: videoUrl }),
  }).catch(() => { });
}

if (els.mainAvatarVideo) {
  els.mainAvatarVideo.addEventListener("ended", () => {
    const finishedUrl = els.mainAvatarVideo.currentSrc || els.mainAvatarVideo.src;
    notifyVideoPlayed(finishedUrl);
    if (mainVideoQueue.length > 0) {
      const nextUrl = mainVideoQueue.shift();
      _startMainPreviewVideo(nextUrl);
      return;
    }
    isPlayingMainVideo = false;
    els.mainAvatarVideo.style.opacity = "0";
    els.mainAvatarVideo.style.pointerEvents = "none";
    els.mainAvatarVideo.removeAttribute("src");
  });
}

async function generateAndPlayAvatarVideo(audioBase64List, replyText, metaEl = null, taskId = null, emotion = "neutral", turnSeq = null) {
  if (!taskId && (!audioBase64List || audioBase64List.length === 0)) return null;
  if (turnSeq !== null && turnSeq !== chatTurnSeq) return null;

  const currentPersona = personasList.find((p) => p.id === currentPersonaId);
  const personaName = currentPersona ? currentPersona.name : "市川 拓";
  const sourceFilename = els.avatarSourceSelect ? els.avatarSourceSelect.value : "";

  if (els.avatarGenBadge) els.avatarGenBadge.style.display = "block";
  els.nowPlaying.textContent = "🎬 チャット返答からアバター映像を生成中...";

  let genBadgeEl = null;
  if (metaEl) {
    genBadgeEl = document.createElement("span");
    genBadgeEl.className = "bubble-timing";
    genBadgeEl.style.color = "var(--accent-2)";
    genBadgeEl.textContent = "🎬 映像生成中...";
    metaEl.prepend(genBadgeEl);
  }

  if (avatarBC) {
    avatarBC.postMessage({
      type: "state_update",
      state: {
        status: "generating",
        status_text: "チャット返答からリップシンク映像を生成中...",
        reply_text: replyText,
        persona_name: personaName,
      },
    });
  }

  try {
    const reqBody = taskId
      ? { task_id: taskId, text: replyText, persona_name: personaName, source_filename: sourceFilename, emotion }
      : { audio_base64_list: audioBase64List, text: replyText, persona_name: personaName, source_filename: sourceFilename, emotion };
    const res = await fetch("/api/avatar/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reqBody),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "映像生成に失敗しました");
    if (turnSeq !== null && turnSeq !== chatTurnSeq) {
      if (data.video_url) notifyVideoPlayed(data.video_url);
      return null;
    }

    if (avatarBC && data.state) {
      avatarBC.postMessage({ type: "state_update", state: data.state });
    }

    playMainPreviewVideo(data.video_url);
    const vt = data.timing;
    if (vt) {
      console.log(
        `[SPEED LOG] 🎬 映像生成完了: 合計 ${vt.total_video_sec}s (音声変換: ${vt.audio_prep_sec}s / Ditto GPU: ${vt.ditto_gen_sec}s / 音声尺: ${vt.audio_duration_sec}s / ${vt.frames}f @ ${vt.effective_fps}fps)`
      );
      els.nowPlaying.textContent = `🎬 映像再生中 (生成 ${vt.total_video_sec}s): ${replyText}`;
      if (genBadgeEl) {
        genBadgeEl.title = `音声変換: ${vt.audio_prep_sec}s / Ditto GPU: ${vt.ditto_gen_sec}s / 音声尺: ${vt.audio_duration_sec}s (${vt.frames}frames, ${vt.effective_fps}fps)`;
        genBadgeEl.textContent = `🎬 映像 ${vt.total_video_sec}s`;
      }
    } else {
      els.nowPlaying.textContent = `🎬 映像再生中: ${replyText}`;
      if (genBadgeEl) {
        genBadgeEl.textContent = "🎬 映像再生完了";
      }
    }
    return data.video_url;
  } catch (err) {
    console.error("映像生成エラー:", err);
    showToast("映像生成エラー: " + err.message);
    if (genBadgeEl) genBadgeEl.textContent = "⚠️ 映像エラー";
    return null;
  } finally {
    if (els.avatarGenBadge) els.avatarGenBadge.style.display = "none";
  }
}

/* ---------- 音声認識 (Web Speech API ＋ Gemini STT フォールバック) ---------- */

let speechRec = null;
let isRecordingVoice = false;
let mediaRecorder = null;
let recordedChunks = [];
let mediaStream = null;
let voiceBaseText = "";
let voiceFinalText = "";
let voiceHasResult = false;
let preferServerStt = false;

function setMicUiState(state) {
  setMainListeningMode(state === "recording");
  if (!els.micBtn) return;
  els.micBtn.classList.remove("is-recording", "is-transcribing");
  if (state === "recording") {
    els.micBtn.classList.add("is-recording");
    els.micBtn.textContent = "⏹️";
    els.micBtn.title = "クリックして音声入力を停止";
  } else if (state === "transcribing") {
    els.micBtn.classList.add("is-transcribing");
    els.micBtn.textContent = "⏳";
    els.micBtn.title = "音声を文字起こし中...";
  } else {
    els.micBtn.textContent = "🎤";
    els.micBtn.title = "マイクで音声入力（クリックで開始/停止）";
  }
}

function stopMediaRecorderStt() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  isRecordingVoice = false;
}

async function startMediaRecorderStt() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("この環境ではマイク入力が利用できません（localhost または https:// で開いてください）");
    setMicUiState("idle");
    return;
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
    mediaRecorder = mimeType ? new MediaRecorder(mediaStream, { mimeType }) : new MediaRecorder(mediaStream);

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
    };

    mediaRecorder.onstop = async () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
        mediaStream = null;
      }
      if (!recordedChunks.length) {
        setMicUiState("idle");
        return;
      }
      setMicUiState("transcribing");
      const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
      const fd = new FormData();
      fd.append("audio", blob, "voice.webm");
      try {
        const res = await fetch("/api/stt", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "音声認識に失敗しました");
        const recognized = (data.text || "").trim();
        if (recognized) {
          els.chatInput.value = (voiceBaseText ? voiceBaseText + " " : "") + recognized;
          if (els.autoSendVoiceToggle && els.autoSendVoiceToggle.checked && !els.sendChatBtn.disabled) {
            sendChat();
          } else {
            els.chatInput.focus();
          }
        } else {
          showToast("音声を聞き取れませんでした。もう一度お試しください。");
        }
      } catch (err) {
        showToast(err.message);
      } finally {
        setMicUiState("idle");
      }
    };

    voiceBaseText = els.chatInput.value.trim();
    isRecordingVoice = true;
    setMicUiState("recording");
    mediaRecorder.start();
    showToast("🎙️ 録音中... 話し終わったらもう一度ボタンを押してください");
  } catch (err) {
    isRecordingVoice = false;
    setMicUiState("idle");
    if (err.name === "NotAllowedError") {
      showToast("マイクの使用が許可されていません。ブラウザのマイク権限を確認してください。");
    } else {
      showToast("マイクを起動できませんでした: " + err.message);
    }
  }
}

function startWebSpeechStt() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec || preferServerStt) {
    startMediaRecorderStt();
    return;
  }

  speechRec = new SpeechRec();
  speechRec.lang = "ja-JP";
  speechRec.interimResults = true;
  speechRec.continuous = false;

  voiceBaseText = els.chatInput.value.trim();
  voiceFinalText = "";
  voiceHasResult = false;
  let fallbackTriggered = false;

  speechRec.onstart = () => {
    isRecordingVoice = true;
    setMicUiState("recording");
  };

  speechRec.onresult = (ev) => {
    let interim = "";
    let finalSeg = "";
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const tr = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) {
        finalSeg += tr;
      } else {
        interim += tr;
      }
    }
    if (finalSeg) {
      voiceFinalText += finalSeg;
      voiceHasResult = true;
    }
    const combined = (voiceFinalText + interim).trim();
    if (combined) {
      els.chatInput.value = (voiceBaseText ? voiceBaseText + " " : "") + combined;
    }
  };

  speechRec.onerror = (ev) => {
    isRecordingVoice = false;
    if (ev.error === "network" || ev.error === "service-not-allowed") {
      // ブラウザ標準の音声認識が使えない場合はサーバー側 Gemini STT へ自動フォールバック
      preferServerStt = true;
      fallbackTriggered = true;
      startMediaRecorderStt();
      return;
    }
    setMicUiState("idle");
    if (ev.error === "not-allowed") {
      showToast("マイクの使用が許可されていません。ブラウザの権限を許可してください。");
    } else if (ev.error !== "aborted" && ev.error !== "no-speech") {
      showToast(`音声認識エラー: ${ev.error}`);
    }
  };

  speechRec.onend = () => {
    if (fallbackTriggered) return;
    isRecordingVoice = false;
    setMicUiState("idle");
    const textToSend = els.chatInput.value.trim();
    if (voiceHasResult && textToSend && els.autoSendVoiceToggle && els.autoSendVoiceToggle.checked && !els.sendChatBtn.disabled) {
      sendChat();
    } else if (textToSend) {
      els.chatInput.focus();
    }
  };

  try {
    speechRec.start();
  } catch (e) {
    isRecordingVoice = false;
    setMicUiState("idle");
    startMediaRecorderStt();
  }
}

function toggleVoiceInput() {
  if (isRecordingVoice) {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopMediaRecorderStt();
    } else if (speechRec) {
      speechRec.stop();
    }
    return;
  }
  startWebSpeechStt();
}

const NOISE_GATE_KEY = "mirai-voice:noise-gate";
const PTT_MODE_KEY = "mirai-voice:ptt-mode";
const NOISE_GATE_LABELS = {
  1: "1: 静か",
  2: "2: やや静か",
  3: "3: 標準",
  4: "4: 騒がしい会場",
  5: "5: 爆音会場",
};
let noiseGateLevel = (() => {
  const n = Number(localStorage.getItem(NOISE_GATE_KEY) || "3");
  return Number.isFinite(n) ? Math.max(1, Math.min(5, Math.round(n))) : 3;
})();
let pttModeEnabled = localStorage.getItem(PTT_MODE_KEY) === "1";
let pttHolding = false;

function updateNoiseGateUi() {
  if (els.noiseGateRange) {
    els.noiseGateRange.value = String(noiseGateLevel);
    setRangeFill(els.noiseGateRange);
  }
  if (els.noiseGateLabel) {
    els.noiseGateLabel.textContent = NOISE_GATE_LABELS[noiseGateLevel] || "3: 標準";
  }
  if (mainVad && typeof mainVad.setNoiseGateLevel === "function") {
    mainVad.setNoiseGateLevel(noiseGateLevel);
  }
}

function updatePttUi() {
  if (els.pttModeToggle) {
    els.pttModeToggle.checked = pttModeEnabled;
  }
  if (els.micBtn && !isRecordingVoice) {
    els.micBtn.title = pttModeEnabled
      ? "押している間だけ録音します（離すと送信）"
      : "マイクで音声入力（クリックで開始/停止）";
  }
}

if (els.noiseGateRange) {
  els.noiseGateRange.addEventListener("input", () => {
    noiseGateLevel = Math.max(1, Math.min(5, Math.round(Number(els.noiseGateRange.value) || 3)));
    localStorage.setItem(NOISE_GATE_KEY, String(noiseGateLevel));
    updateNoiseGateUi();
    if (avatarBC) {
      avatarBC.postMessage({ type: "noise_gate_update", level: noiseGateLevel });
    }
  });
}

if (els.pttModeToggle) {
  els.pttModeToggle.addEventListener("change", () => {
    pttModeEnabled = Boolean(els.pttModeToggle.checked);
    localStorage.setItem(PTT_MODE_KEY, pttModeEnabled ? "1" : "0");
    updatePttUi();
    if (avatarBC) {
      avatarBC.postMessage({ type: "ptt_mode_update", enabled: pttModeEnabled });
    }
    showToast(
      pttModeEnabled
        ? "👇 長押し録音(PTT)をONにしました（🎤ボタンを押している間だけ録音）"
        : "🎤 通常マイクモードに戻しました（クリックで開始/停止）"
    );
  });
}

function stopVoiceInputIfRecording() {
  if (!isRecordingVoice) return;
  if (mediaRecorder && mediaRecorder.state === "recording") {
    stopMediaRecorderStt();
  } else if (speechRec) {
    try { speechRec.stop(); } catch (_) { }
  }
}

if (els.micBtn) {
  els.micBtn.addEventListener("click", (e) => {
    if (pttModeEnabled) {
      e.preventDefault();
      return;
    }
    toggleVoiceInput();
  });
  els.micBtn.addEventListener("pointerdown", (e) => {
    if (!pttModeEnabled) return;
    e.preventDefault();
    if (pttHolding || isRecordingVoice) return;
    pttHolding = true;
    try { els.micBtn.setPointerCapture(e.pointerId); } catch (_) { }
    startWebSpeechStt();
  });
  const endPttHold = () => {
    if (!pttHolding) return;
    pttHolding = false;
    stopVoiceInputIfRecording();
  };
  els.micBtn.addEventListener("pointerup", endPttHold);
  els.micBtn.addEventListener("pointercancel", endPttHold);
}

/* ---------- ハンズフリー常時対話 (VAD + 割り込み + 傾聴うなずき) ---------- */

let mainVad = null;
let mainHandsFreeOn = false;
let mainVadTranscribing = false;

function updateHandsFreeBtnUi(hearing = false) {
  if (!els.handsfreeBtn) return;
  els.handsfreeBtn.classList.toggle("is-active", mainHandsFreeOn && !hearing);
  els.handsfreeBtn.classList.toggle("is-hearing", mainHandsFreeOn && hearing);
  if (!mainHandsFreeOn) {
    els.handsfreeBtn.textContent = "📞 ハンズフリー対話: OFF";
  } else if (hearing) {
    els.handsfreeBtn.textContent = "🎙️ 聞いています...（割り込み可）";
  } else {
    els.handsfreeBtn.textContent = "🟢 ハンズフリー対話: ON";
  }
}

async function toggleMainHandsFree() {
  if (mainHandsFreeOn) {
    mainHandsFreeOn = false;
    if (mainVad) {
      mainVad.stop();
      mainVad = null;
    }
    setMainListeningMode(false);
    updateHandsFreeBtnUi(false);
    showToast("ハンズフリー対話をOFFにしました");
    return;
  }

  if (typeof window.HandsFreeVAD !== "function") {
    showToast("VADモジュールの読み込みに失敗しました。ページを再読み込みしてください。");
    return;
  }

  mainVad = new window.HandsFreeVAD({
    noiseGateLevel,
    isAiSpeaking: () => isPlayingMainVideo || Boolean(activeChatAbortController) || (els.audio && !els.audio.paused),
    onBargeIn: () => {
      bargeInStopAll();
      els.nowPlaying.textContent = "🎙️ 割り込み検知 — お話を聞いています...";
    },
    onListeningChange: (listening) => {
      setMainListeningMode(listening);
      updateHandsFreeBtnUi(listening);
      if (listening) {
        els.nowPlaying.textContent = "🎙️ 音声を聞いています...";
      }
    },
    onSpeechEnd: async (wavBlob) => {
      if (mainVadTranscribing) return;
      mainVadTranscribing = true;
      els.nowPlaying.textContent = "⏳ 音声を文字起こし中...";
      try {
        const fd = new FormData();
        fd.append("audio", wavBlob, "vad_speech.wav");
        const res = await fetch("/api/stt", { method: "POST", body: fd });
        const data = await res.json();
        const txt = (data.text || "").trim();
        if (res.ok && txt) {
          els.chatInput.value = txt;
          await sendChat();
        } else {
          els.nowPlaying.textContent = "🟢 話しかけてください（ハンズフリー待機中）";
        }
      } catch (e) {
        console.warn("HandsFree STT error:", e);
      } finally {
        mainVadTranscribing = false;
      }
    },
    onError: (msg) => {
      mainHandsFreeOn = false;
      updateHandsFreeBtnUi(false);
      showToast(msg);
    },
  });

  const ok = await mainVad.start();
  if (ok) {
    mainHandsFreeOn = true;
    updateHandsFreeBtnUi(false);
    refreshFillerClips({ trigger: true });
    showToast("🟢 ハンズフリー対話をONにしました！ボタンを押さずに話しかけてください（会話中の割り込みもOK）");
  }
}

if (els.handsfreeBtn) {
  els.handsfreeBtn.addEventListener("click", toggleMainHandsFree);
}

if (els.instantFillerToggle) {
  const savedFiller = localStorage.getItem(INSTANT_FILLER_KEY);
  if (savedFiller === "0") els.instantFillerToggle.checked = false;
  els.instantFillerToggle.addEventListener("change", () => {
    localStorage.setItem(INSTANT_FILLER_KEY, els.instantFillerToggle.checked ? "1" : "0");
    if (els.instantFillerToggle.checked) refreshFillerClips({ trigger: true });
  });
}

/* ---------- ローカルLLM (Ollama) 設定管理 ---------- */

async function loadLlmStatus() {
  if (els.ttsProviderSelect) {
    const savedTts = localStorage.getItem(TTS_PROVIDER_KEY);
    if (savedTts && ["fish", "gemini-lite", "gemini-flash", "local"].includes(savedTts)) {
      els.ttsProviderSelect.value = savedTts;
    }
  }
  if (!els.llmProviderSelect || !els.localModelSelect) return;
  const savedProvider = localStorage.getItem(LLM_PROVIDER_KEY);
  if (savedProvider === "ollama" || savedProvider === "gemini") {
    els.llmProviderSelect.value = savedProvider;
  }
  const updateModelSelectVisibility = () => {
    const isLocal = els.llmProviderSelect.value === "ollama";
    els.localModelSelect.style.display = isLocal ? "inline-block" : "none";
  };
  updateModelSelectVisibility();

  try {
    const res = await fetch("/api/llm/status");
    if (!res.ok) return;
    const data = await res.json();
    els.localModelSelect.innerHTML = "";
    if (data.ollama_running && data.models && data.models.length > 0) {
      for (const m of data.models) {
        const opt = document.createElement("option");
        opt.value = m;
        opt.textContent = m;
        els.localModelSelect.appendChild(opt);
      }
      const savedModel = localStorage.getItem(LLM_MODEL_KEY);
      if (savedModel && data.models.includes(savedModel)) {
        els.localModelSelect.value = savedModel;
      } else if (data.default_local_model && data.models.includes(data.default_local_model)) {
        els.localModelSelect.value = data.default_local_model;
      }
    } else {
      const opt = document.createElement("option");
      opt.value = data.default_local_model || "qwen2.5:7b";
      opt.textContent = data.ollama_running ? "モデル未DL (qwen2.5:7b等)" : "Ollama未起動";
      els.localModelSelect.appendChild(opt);
    }
  } catch (e) {
    console.warn("LLM状態取得失敗:", e);
  }
}

if (els.llmProviderSelect) {
  els.llmProviderSelect.addEventListener("change", () => {
    const val = els.llmProviderSelect.value;
    localStorage.setItem(LLM_PROVIDER_KEY, val);
    if (els.localModelSelect) {
      els.localModelSelect.style.display = val === "ollama" ? "inline-block" : "none";
    }
    if (val === "ollama") {
      loadLlmStatus();
    }
  });
}

if (els.localModelSelect) {
  els.localModelSelect.addEventListener("change", () => {
    localStorage.setItem(LLM_MODEL_KEY, els.localModelSelect.value);
  });
}

if (els.ttsProviderSelect) {
  els.ttsProviderSelect.addEventListener("change", () => {
    localStorage.setItem(TTS_PROVIDER_KEY, els.ttsProviderSelect.value);
    refreshFillerClips({ trigger: true });
  });
}

/* ---------- AI対話 (Chat - ストリーミング版) ---------- */

function setChatLoading(loading) {
  els.sendChatBtn.disabled = loading;
  els.sendChatBtn.classList.toggle("is-loading", loading);
  const withTts = els.enableTtsToggle ? els.enableTtsToggle.checked : false;
  els.sendChatBtn.querySelector(".btn-label").textContent = loading
    ? (withTts ? "思考＆発話中..." : "思考中...")
    : "話す";
  if (loading) els.nowPlaying.textContent = withTts ? "思考中＆音声生成中..." : "考え中...";
}

const EMOTION_BADGE_MAP = {
  smile: "😊 笑顔",
  laugh: "😆 笑い",
  surprise: "😮 驚き",
  think: "🤔 考え中",
  nod: "😌 うなずき",
};

async function sendChat() {
  const message = els.chatInput.value.trim();
  const voice = els.voice.value;

  if (!message) return;
  if (!voice) {
    showToast("声を選択してください。");
    return;
  }

  const useAvatarVideo = els.enableAvatarVideoToggle ? els.enableAvatarVideoToggle.checked : true;
  const enableTts = (els.enableTtsToggle ? els.enableTtsToggle.checked : false) || useAvatarVideo;

  if (enableTts && !useAvatarVideo) ensureAudioGraph();
  setChatLoading(true);
  setMainListeningMode(false);

  chatTurnSeq += 1;
  const myTurnSeq = chatTurnSeq;
  if (activeChatAbortController) {
    try { activeChatAbortController.abort(); } catch (_) { }
  }
  activeChatAbortController = new AbortController();

  // 0. 送信した瞬間に発言意図を0ms分類し、文脈に合う超短尺相槌（または無音うなずき）を即再生
  let spokenFiller = "";
  if (useAvatarVideo && enableTts) {
    spokenFiller = playInstantFiller(message);
  }

  // 1. ユーザーの吹き出しを追加
  appendChatBubble("user", message);
  els.chatInput.value = "";

  const speed = Number(els.speed.value);

  // 2. AIの吹き出しをプレースホルダーとして配置（リアルタイムタイピング用）
  const aiBubble = createStreamingAiBubble();
  const textEl = aiBubble.querySelector(".bubble-text");
  const metaEl = aiBubble.querySelector(".bubble-meta");
  const cursorEl = aiBubble.querySelector(".typing-cursor");

  let fullReplyText = "";
  let detectedEmotion = "neutral";
  const audioSegments = [];
  const audioBase64Segments = [];
  let firstAudioPlayed = false;
  let avatarPipelineChain = Promise.resolve();
  let pipelinedVideoCount = 0;

  const llmProvider = els.llmProviderSelect ? els.llmProviderSelect.value : "gemini";
  const llmModel = els.localModelSelect ? els.localModelSelect.value : "";
  const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";

  try {
    const res = await fetch("/api/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: activeChatAbortController.signal,
      body: JSON.stringify({
        message,
        voice,
        person_id: currentPersonaId,
        speed: speed === 1 ? null : speed,
        history: chatHistory,
        enable_tts: enableTts,
        avatar_mode: useAvatarVideo,
        llm_provider: llmProvider,
        llm_model: llmModel,
        tts_provider: ttsProvider,
        spoken_filler: spokenFiller,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (myTurnSeq !== chatTurnSeq) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop(); // 未完了の行をバッファに残す

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;

        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        let payload;
        try {
          payload = JSON.parse(jsonStr);
        } catch (pe) {
          console.warn("SSEパースエラー:", pe, jsonStr);
          continue;
        }

        if (payload.type === "emotion" && payload.emotion) {
          detectedEmotion = payload.emotion;
          if (EMOTION_BADGE_MAP[detectedEmotion] && metaEl) {
            const emoBadge = document.createElement("span");
            emoBadge.className = "bubble-emotion-badge";
            emoBadge.textContent = EMOTION_BADGE_MAP[detectedEmotion];
            metaEl.prepend(emoBadge);
          }
        } else if (payload.type === "text_chunk") {
          fullReplyText += payload.text;
          textEl.textContent = fullReplyText;
          if (cursorEl) textEl.appendChild(cursorEl);
          els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
        } else if (payload.type === "audio_segment") {
          if (myTurnSeq !== chatTurnSeq) break;
          const blobUrl = b64ToBlobUrl(payload.audio_base64, payload.audio_mime || "");
          const segItem = {
            index: payload.index,
            text: payload.text,
            url: blobUrl,
            latencySec: payload.latency_sec,
          };
          audioSegments.push(segItem);
          audioBase64Segments.push(payload.audio_base64);

          if (!firstAudioPlayed) {
            firstAudioPlayed = true;
            console.log(`[DEBUG] ⚡ 初声レイテンシー: ${payload.latency_sec}秒`);
          }

          // アバター映像モードがOFFの時は音声を即時再生、ONの時は1文目から即座に先行映像生成＆キュー再生
          if (!useAvatarVideo) {
            audioQueue.enqueue(segItem);
          } else if (payload.avatar_task_id) {
            pipelinedVideoCount += 1;
            const segNum = pipelinedVideoCount;
            const taskId = payload.avatar_task_id;
            const segText = payload.text;
            const segB64 = payload.audio_base64;
            const segEmo = payload.emotion || detectedEmotion;
            avatarPipelineChain = avatarPipelineChain.then(() =>
              generateAndPlayAvatarVideo([segB64], segText, segNum === 1 ? metaEl : null, taskId, segEmo, myTurnSeq)
            );
          }
        } else if (payload.type === "done") {
          if (cursorEl) cursorEl.remove();

          // タイミング情報
          const timing = payload.timing;
          if (timing) {
            console.log(
              `[DEBUG] ⏱️ 完了: 合計 ${timing.total_sec}秒 (Gemini初速: ${timing.gemini_first_sec}秒, 最初の声: ${timing.first_audio_sec || "-"}秒, TTS計: ${timing.tts_total_sec}秒)`
            );
            const timingBadge = document.createElement("span");
            timingBadge.className = "bubble-timing";
            if (timing.enable_tts && timing.first_audio_sec) {
              timingBadge.title = `最初の声: ${timing.first_audio_sec}s / Gemini: ${timing.gemini_first_sec}s / 全完了: ${timing.total_sec}s`;
              timingBadge.textContent = `⚡ 初声 ${timing.first_audio_sec}s / ⏱️ ${timing.total_sec}s`;
            } else {
              timingBadge.title = `Gemini: ${timing.gemini_total_sec}s / 全完了: ${timing.total_sec}s`;
              timingBadge.textContent = `⚡ ${timing.gemini_total_sec}s`;
            }
            metaEl.prepend(timingBadge);
          }

          // 「もう一度聴く」または「声で聴く」ボタンの設定
          const playBtn = document.createElement("button");
          playBtn.className = "bubble-play-btn";
          playBtn.type = "button";

          if (audioSegments.length > 0) {
            let generatedVideoUrl = null;
            playBtn.innerHTML = useAvatarVideo ? "▶ 映像をもう一度再生" : "▶ もう一度聴く";
            playBtn.addEventListener("click", () => {
              if (generatedVideoUrl) {
                playMainPreviewVideo(generatedVideoUrl);
                if (avatarBC) {
                  avatarBC.postMessage({
                    type: "state_update",
                    state: {
                      status: "ready",
                      video_id: Date.now(),
                      video_url: generatedVideoUrl,
                      reply_text: fullReplyText,
                    },
                  });
                }
              } else {
                ensureAudioGraph();
                audioQueue.playAll(audioSegments);
              }
            });
            metaEl.append(playBtn);

            // 履歴に追加
            addHistory({
              id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
              text: fullReplyText,
              voice: payload.voice,
              url: audioSegments[0].url,
              filename: `tts_${timestampForFile(new Date())}.mp3`,
              createdAt: new Date(),
            });

            // 1文目先行パイプラインで未起動の場合のみ、done後にまとめて生成
            if (useAvatarVideo && pipelinedVideoCount === 0 && (payload.avatar_task_id || audioBase64Segments.length > 0)) {
              generateAndPlayAvatarVideo(audioBase64Segments, fullReplyText, metaEl, payload.avatar_task_id || null, payload.emotion || detectedEmotion, myTurnSeq).then((vUrl) => {
                if (vUrl) generatedVideoUrl = vUrl;
              });
            }
          } else {
            // TTSがOFFだった場合：オンデマンドで生成するボタン
            playBtn.innerHTML = "🎬 映像で話す / 声で聴く";
            playBtn.addEventListener("click", async () => {
              playBtn.disabled = true;
              playBtn.innerHTML = "⏳ 生成中...";
              try {
                const spd = Number(els.speed.value);
                const resTts = await fetch("/api/tts", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    text: fullReplyText,
                    voice: els.voice.value,
                    speed: spd === 1 ? null : spd,
                  }),
                });
                if (!resTts.ok) throw new Error("音声の生成に失敗しました");
                const blob = await resTts.blob();
                const item = {
                  id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
                  text: fullReplyText,
                  voice: els.voice.value,
                  url: URL.createObjectURL(blob),
                  filename: `tts_${timestampForFile(new Date())}.mp3`,
                  createdAt: new Date(),
                };
                addHistory(item);
                const wantVideo = els.enableAvatarVideoToggle ? els.enableAvatarVideoToggle.checked : true;
                if (wantVideo) {
                  const arrBuf = await blob.arrayBuffer();
                  const bytes = new Uint8Array(arrBuf);
                  let binary = "";
                  for (let i = 0; i < bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                  }
                  const b64 = btoa(binary);
                  const vUrl = await generateAndPlayAvatarVideo([b64], fullReplyText, metaEl);
                  playBtn.disabled = false;
                  playBtn.innerHTML = "▶ 映像をもう一度再生";
                  playBtn.onclick = () => {
                    if (vUrl) {
                      playMainPreviewVideo(vUrl);
                      if (avatarBC) {
                        avatarBC.postMessage({
                          type: "state_update",
                          state: { status: "ready", video_id: Date.now(), video_url: vUrl, reply_text: fullReplyText },
                        });
                      }
                    } else {
                      playItem(item);
                    }
                  };
                } else {
                  ensureAudioGraph();
                  playItem(item);
                  playBtn.disabled = false;
                  playBtn.innerHTML = "▶ もう一度聴く";
                  playBtn.onclick = () => playItem(item);
                }
              } catch (e) {
                showToast(e.message);
                playBtn.disabled = false;
                playBtn.innerHTML = "🎬 映像で話す / 声で聴く";
              }
            });
            metaEl.append(playBtn);
          }

          // 会話履歴更新
          chatHistory.push({ role: "user", text: message });
          chatHistory.push({ role: "model", text: fullReplyText });
          handleVisitorTurnCompleted({
            waitPlayback: true,
            pendingChain: avatarPipelineChain,
            turnSeq: myTurnSeq,
          });
        } else if (payload.type === "error") {
          throw new Error(payload.message || "ストリーミングエラー");
        }
      }
    }
  } catch (e) {
    if (cursorEl) cursorEl.remove();
    if (e && e.name === "AbortError") {
      if (!fullReplyText) textEl.textContent = "（割り込みにより中断）";
    } else {
      showToast(e.message);
      textEl.textContent = `（エラー: ${e.message}）`;
      els.nowPlaying.textContent = "対話エラー";
    }
  } finally {
    if (myTurnSeq === chatTurnSeq) {
      activeChatAbortController = null;
      setChatLoading(false);
    }
    els.chatInput.focus();
  }
}

function createStreamingAiBubble() {
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble chat-bubble-ai";

  const p = document.createElement("p");
  p.className = "bubble-text";

  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";
  p.appendChild(cursor);

  const meta = document.createElement("div");
  meta.className = "bubble-meta";

  bubble.append(p, meta);
  els.chatMessages.append(bubble);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  return bubble;
}

function appendChatBubble(role, text, audioItem = null, timing = null) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble chat-bubble-${role === "user" ? "user" : "ai"}`;

  const p = document.createElement("p");
  p.textContent = text;
  bubble.append(p);

  if (role === "model") {
    const meta = document.createElement("div");
    meta.className = "bubble-meta";

    if (timing) {
      const timingBadge = document.createElement("span");
      timingBadge.className = "bubble-timing";
      timingBadge.title = `Gemini: ${timing.gemini_sec}s / TTS: ${timing.tts_sec}s`;
      timingBadge.textContent = `⏱️ ${timing.total_sec}s`;
      meta.append(timingBadge);
    }

    const playBtn = document.createElement("button");
    playBtn.className = "bubble-play-btn";
    playBtn.type = "button";

    if (audioItem && audioItem.url) {
      playBtn.innerHTML = "▶ もう一度聴く";
      playBtn.addEventListener("click", () => {
        ensureAudioGraph();
        playItem(audioItem);
      });
    } else {
      playBtn.innerHTML = "🔊 声で聴く";
      playBtn.addEventListener("click", async () => {
        ensureAudioGraph();
        playBtn.disabled = true;
        playBtn.innerHTML = "⏳ 生成中...";
        try {
          const speed = Number(els.speed.value);
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text,
              voice: els.voice.value,
              speed: speed === 1 ? null : speed,
            }),
          });
          if (!res.ok) throw new Error("音声の生成に失敗しました");
          const blob = await res.blob();
          const item = {
            id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
            text,
            voice: els.voice.value,
            url: URL.createObjectURL(blob),
            filename: `tts_${timestampForFile(new Date())}.mp3`,
            createdAt: new Date(),
          };
          addHistory(item);
          playItem(item);
          playBtn.disabled = false;
          playBtn.innerHTML = "▶ もう一度聴く";
          playBtn.onclick = () => playItem(item);
        } catch (e) {
          showToast(e.message);
          playBtn.disabled = false;
          playBtn.innerHTML = "🔊 声で聴く";
        }
      });
    }

    meta.append(playBtn);
    bubble.append(meta);
  }

  els.chatMessages.append(bubble);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

/* ---------- テキスト読み上げ (TTS) ---------- */

function setTtsLoading(loading) {
  els.speakBtn.disabled = loading;
  els.speakBtn.classList.toggle("is-loading", loading);
  els.speakBtn.querySelector(".btn-label").textContent = loading ? "生成中..." : "読み上げる";
  if (loading) els.nowPlaying.textContent = "音声を生成しています...";
}

async function speakTts() {
  const text = els.ttsText.value.trim();
  const voice = els.voice.value;
  if (!text) {
    showToast("読み上げる文章を入力してください。");
    els.ttsText.focus();
    return;
  }
  if (!voice) {
    showToast("声を選択してください。");
    return;
  }

  ensureAudioGraph();
  setTtsLoading(true);

  const speed = Number(els.speed.value);
  const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice, speed: speed === 1 ? null : speed, tts_provider: ttsProvider }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const createdAt = new Date();
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      text,
      voice,
      url: URL.createObjectURL(blob),
      filename: `tts_${timestampForFile(createdAt)}.mp3`,
      createdAt,
    };
    addHistory(item);
    const useAvatarVideo = els.enableAvatarVideoToggle ? els.enableAvatarVideoToggle.checked : true;
    if (useAvatarVideo) {
      const arrBuf = await blob.arrayBuffer();
      const bytes = new Uint8Array(arrBuf);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const b64 = btoa(binary);
      await generateAndPlayAvatarVideo([b64], text);
    } else {
      playItem(item);
    }
  } catch (e) {
    els.nowPlaying.textContent = "生成に失敗しました";
    showToast(e.message);
  } finally {
    setTtsLoading(false);
  }
}

/* ---------- 再生コントロール ---------- */

function ensureAudioGraph() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    audioCtx.createMediaElementSource(els.audio).connect(analyser);
    analyser.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playItem(item) {
  activeId = item.id;
  els.audio.src = item.url;
  els.audio.play().catch(() => showToast("自動再生がブロックされました。再生ボタンを押してください。"));
  els.nowPlaying.textContent = `${item.voice}：${item.text}`;
  els.playBtn.disabled = false;
  els.seek.disabled = false;
  els.download.href = item.url;
  els.download.download = item.filename;
  els.download.classList.remove("is-disabled");
  els.download.removeAttribute("aria-disabled");
  renderHistory();
}

function togglePlay() {
  ensureAudioGraph();
  if (els.audio.paused) els.audio.play();
  else els.audio.pause();
}

els.audio.addEventListener("play", () => els.playBtn.classList.add("is-playing"));
els.audio.addEventListener("pause", () => els.playBtn.classList.remove("is-playing"));
els.audio.addEventListener("ended", () => els.playBtn.classList.remove("is-playing"));
els.audio.addEventListener("loadedmetadata", () => {
  els.seek.max = els.audio.duration || 0;
  els.timeTotal.textContent = formatTime(els.audio.duration);
});
els.audio.addEventListener("timeupdate", () => {
  if (!seeking) els.seek.value = els.audio.currentTime;
  els.timeCurrent.textContent = formatTime(els.audio.currentTime);
  setRangeFill(els.seek);
});

let seeking = false;
els.seek.addEventListener("input", () => {
  seeking = true;
  els.timeCurrent.textContent = formatTime(Number(els.seek.value));
  setRangeFill(els.seek);
});
els.seek.addEventListener("change", () => {
  els.audio.currentTime = Number(els.seek.value);
  seeking = false;
});

/* ---------- 履歴 ---------- */

function addHistory(item) {
  history.unshift(item);
  while (history.length > MAX_HISTORY) URL.revokeObjectURL(history.pop().url);
  renderHistory();
}

function renderHistory() {
  els.historyList.innerHTML = "";
  if (!history.length) {
    els.historyList.innerHTML = '<li class="history-empty">まだ発話はありません</li>';
    return;
  }
  for (const item of history) {
    const li = document.createElement("li");
    li.className = "history-item" + (item.id === activeId ? " is-active" : "");
    li.title = item.text;

    const dot = document.createElement("span");
    dot.className = "history-dot";

    const body = document.createElement("div");
    body.className = "history-body";
    const text = document.createElement("p");
    text.className = "history-text";
    text.textContent = item.text;
    const meta = document.createElement("p");
    meta.className = "history-meta";
    meta.textContent = `${item.voice}・${item.createdAt.toLocaleTimeString("ja-JP")}`;
    body.append(text, meta);

    const dl = document.createElement("a");
    dl.className = "btn-ghost";
    dl.href = item.url;
    dl.download = item.filename;
    dl.title = "mp3 をダウンロード";
    dl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 19h14"/></svg>';
    dl.addEventListener("click", (e) => e.stopPropagation());

    li.append(dot, body, dl);
    li.addEventListener("click", () => {
      ensureAudioGraph();
      playItem(item);
    });
    els.historyList.append(li);
  }
}

function clearHistory() {
  els.audio.pause();
  els.audio.removeAttribute("src");
  els.audio.load();
  for (const item of history) URL.revokeObjectURL(item.url);
  history = [];
  activeId = null;
  els.playBtn.disabled = true;
  els.seek.disabled = true;
  els.seek.value = 0;
  setRangeFill(els.seek);
  els.timeCurrent.textContent = "0:00";
  els.timeTotal.textContent = "0:00";
  els.download.classList.add("is-disabled");
  els.download.removeAttribute("href");
  els.nowPlaying.textContent = "メッセージを送信するか文章を読み上げてください";
  renderHistory();
}

/* ---------- ビジュアライザー ---------- */

const ctx2d = els.canvas.getContext("2d");

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = els.canvas.getBoundingClientRect();
  els.canvas.width = Math.round(width * dpr);
  els.canvas.height = Math.round(height * dpr);
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw(t) {
  const { width, height } = els.canvas.getBoundingClientRect();
  ctx2d.clearRect(0, 0, width, height);

  const bars = 48;
  const gap = 4;
  const barW = (width - gap * (bars - 1)) / bars;
  const mid = height * 0.45;
  const playing = analyser && !els.audio.paused;

  if (playing) analyser.getByteFrequencyData(freqData);

  const grad = ctx2d.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, "hsl(262, 90%, 68%)");
  grad.addColorStop(0.5, "hsl(220, 90%, 65%)");
  grad.addColorStop(1, "hsl(190, 95%, 58%)");
  ctx2d.fillStyle = grad;

  for (let i = 0; i < bars; i++) {
    let level;
    if (playing) {
      const idx = Math.floor((i / bars) * freqData.length * 0.7);
      level = freqData[idx] / 255;
    } else {
      level = 0.05 + 0.04 * Math.sin(t / 600 + i * 0.35);
    }
    const h = Math.max(2, level * (height * 0.7));
    const x = i * (barW + gap);
    ctx2d.globalAlpha = 0.95;
    roundRect(x, mid - h / 2, barW, h, barW / 2);
  }
  ctx2d.globalAlpha = 1;
  requestAnimationFrame(draw);
}

function roundRect(x, y, w, h, r) {
  r = Math.min(r, h / 2, w / 2);
  ctx2d.beginPath();
  ctx2d.moveTo(x + r, y);
  ctx2d.arcTo(x + w, y, x + w, y + h, r);
  ctx2d.arcTo(x + w, y + h, x, y + h, r);
  ctx2d.arcTo(x, y + h, x, y, r);
  ctx2d.arcTo(x, y, x + w, y, r);
  ctx2d.fill();
}

/* ---------- マルチペルソナ（人物AI）管理 ---------- */

async function loadPersonas() {
  try {
    const res = await fetch("/api/personas");
    if (!res.ok) return;
    const data = await res.json();
    personasList = data.personas || [];

    if (els.personaSelect) {
      els.personaSelect.innerHTML = "";
      for (const p of personasList) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = `${p.name} (${p.nickname || p.name})`;
        els.personaSelect.appendChild(opt);
      }
      els.personaSelect.value = currentPersonaId;
      if (!els.personaSelect.value && personasList.length > 0) {
        currentPersonaId = personasList[0].id;
        els.personaSelect.value = currentPersonaId;
      }
    }

    updateCurrentPersonaUI();
    localStorage.setItem("mirai-voice:current-persona", currentPersonaId);
  } catch (e) {
    console.warn("ペルソナ一覧の取得失敗:", e);
  }
}

function updateCurrentPersonaUI() {
  const current = personasList.find((p) => p.id === currentPersonaId);
  const canDelete = Boolean(current && current.id !== "taku");
  if (els.deletePersonaBtn) {
    els.deletePersonaBtn.classList.toggle("is-hidden", !canDelete);
  }
  if (els.dialogDeletePersonaBtn) {
    els.dialogDeletePersonaBtn.classList.toggle("is-hidden", !canDelete);
  }
  if (typeof syncInterviewPersonaContext === "function") {
    syncInterviewPersonaContext(currentPersonaId);
  }
  if (typeof updateInterviewTargetBadge === "function") {
    updateInterviewTargetBadge();
  }
  // そのペルソナに声が設定されていれば声を自動選択し、紐づく画像も同期
  if (current && current.voice_name && els.voice) {
    const voiceOpts = Array.from(els.voice.options);
    if (voiceOpts.some((o) => o.value === current.voice_name)) {
      els.voice.value = current.voice_name;
      syncAvatarWithVoice(current.voice_name, { silent: true });
    }
  }
}

async function deleteCurrentPersona() {
  const current = personasList.find((p) => p.id === currentPersonaId);
  if (!current || current.id === "taku") {
    showToast("デフォルトの人物（市川 拓）は削除できません");
    return;
  }
  const label = current.nickname && current.nickname !== current.name
    ? `${current.name} (${current.nickname})`
    : current.name;
  const ok = confirm(
    `「${label}」を削除しますか？\n\n※ この人物専用に登録されたクローン音声・顔画像・キャッシュ動画もあわせて削除されます。`
  );
  if (!ok) return;

  try {
    const res = await fetch(`/api/personas/${encodeURIComponent(current.id)}?cleanup_assets=1`, {
      method: "DELETE",
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "削除に失敗しました");

    if (els.dialog && els.dialog.open) els.dialog.close();
    if (typeof deleteSavedInterviewSession === "function") {
      deleteSavedInterviewSession(current.id);
    }
    currentPersonaId = "taku";
    localStorage.setItem("mirai-voice:current-persona", currentPersonaId);
    await loadAvatarSources();
    await loadVoices();
    await loadPersonas();
    showToast(`🗑 「${label}」を削除しました`);
  } catch (err) {
    showToast(err.message || "削除に失敗しました");
  }
}

if (els.deletePersonaBtn) {
  els.deletePersonaBtn.addEventListener("click", deleteCurrentPersona);
}
if (els.dialogDeletePersonaBtn) {
  els.dialogDeletePersonaBtn.addEventListener("click", deleteCurrentPersona);
}

if (els.personaSelect) {
  els.personaSelect.addEventListener("change", (e) => {
    currentPersonaId = e.target.value;
    localStorage.setItem("mirai-voice:current-persona", currentPersonaId);
    updateCurrentPersonaUI();
    showToast(`対話AIを「${els.personaSelect.options[els.personaSelect.selectedIndex].text}」に切り替えました`);
  });
}

/* ---------- 人格設定モーダル ---------- */

async function openPersonaDialog() {
  els.personaStatus.textContent = "";
  try {
    const res = await fetch("/api/personas/" + encodeURIComponent(currentPersonaId));
    const data = await res.json();
    els.personaTextarea.value = data.content || "";
  } catch (e) {
    els.personaTextarea.value = "読み込みに失敗しました";
  }
  els.dialog.showModal();
}

async function savePersona() {
  const content = els.personaTextarea.value.trim();
  if (!content) return;
  els.savePersonaBtn.disabled = true;
  try {
    const res = await fetch("/api/personas/" + encodeURIComponent(currentPersonaId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      els.personaStatus.textContent = "✓ 保存しました";
      setTimeout(() => els.dialog.close(), 1000);
    } else {
      showToast("保存に失敗しました");
    }
  } catch (e) {
    showToast("保存エラー: " + e.message);
  } finally {
    els.savePersonaBtn.disabled = false;
  }
}

if (els.personaBtn) els.personaBtn.addEventListener("click", openPersonaDialog);
if (els.closeDialogBtn) els.closeDialogBtn.addEventListener("click", () => els.dialog.close());
if (els.savePersonaBtn) els.savePersonaBtn.addEventListener("click", savePersona);

/* ---------- クローン音声の管理・追加モーダル ---------- */

async function openVoiceDialog() {
  if (!els.voiceDialog) return;
  if (els.cloneStatus) els.cloneStatus.textContent = "";
  if (els.linkStatus) els.linkStatus.textContent = "";
  await loadVoiceManageList();
  els.voiceDialog.showModal();
}

async function loadVoiceManageList() {
  if (!els.voiceManageList) return;
  els.voiceManageList.innerHTML = '<div class="empty-state">読み込み中...</div>';
  try {
    const res = await fetch("/api/voices");
    const data = await res.json();
    renderVoiceManageList(data.voices || []);
  } catch (e) {
    els.voiceManageList.innerHTML = '<div class="empty-state">声一覧の取得に失敗しました</div>';
  }
}

function renderVoiceManageList(voices) {
  if (!els.voiceManageList) return;
  els.voiceManageList.innerHTML = "";
  if (!voices || voices.length === 0) {
    els.voiceManageList.innerHTML = '<div class="empty-state">登録されている声がありません。下から追加してください。</div>';
    return;
  }

  for (const v of voices) {
    const card = document.createElement("div");
    card.className = "voice-item-card";

    const info = document.createElement("div");
    info.className = "voice-item-info";
    info.innerHTML = `
      <span class="voice-item-name">${escapeHtml(v.name)}</span>
      <span class="voice-item-id">ID: ${escapeHtml(v.id || "-")}</span>
    `;

    const avatarBindWrap = document.createElement("div");
    avatarBindWrap.style.cssText = "display:flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap;";
    const avatarSelect = document.createElement("select");
    avatarSelect.style.cssText = "font-size:0.75rem;padding:2px 6px;max-width:160px;";
    avatarSelect.title = "この声に紐付ける顔画像";
    const noneOpt = document.createElement("option");
    noneOpt.value = "";
    noneOpt.textContent = "🖼️ 画像未設定";
    avatarSelect.appendChild(noneOpt);
    for (const s of avatarSourcesList) {
      const opt = document.createElement("option");
      opt.value = s.filename;
      opt.textContent = `🖼️ ${s.filename}`;
      avatarSelect.appendChild(opt);
    }
    avatarSelect.value = v.avatar || "";
    avatarSelect.addEventListener("change", async () => {
      const newAvatar = avatarSelect.value;
      try {
        const res = await fetch(`/api/voices/${encodeURIComponent(v.name)}/avatar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar: newAvatar }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "紐付けに失敗しました");
        showToast(newAvatar ? `声「${v.name}」に画像「${newAvatar}」を設定し、待機映像を準備しました` : `声「${v.name}」の画像紐付けを解除しました`);
        await loadVoices();
        if (els.voice.value === v.name && newAvatar) {
          await syncAvatarWithVoice(v.name, { silent: true });
        }
      } catch (err) {
        showToast(err.message);
      }
    });
    avatarBindWrap.appendChild(avatarSelect);
    info.appendChild(avatarBindWrap);

    const actions = document.createElement("div");
    actions.className = "voice-item-actions";

    const testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.className = "btn-voice-test";
    testBtn.textContent = "🔊 試聴";
    testBtn.addEventListener("click", () => testVoice(v.name, testBtn));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-voice-delete";
    deleteBtn.textContent = "🗑️ 削除";
    deleteBtn.addEventListener("click", () => deleteVoice(v.name));

    actions.append(testBtn, deleteBtn);
    card.append(info, actions);
    els.voiceManageList.append(card);
  }
}

let testAudio = null;
async function testVoice(voiceName, btn) {
  if (testAudio) {
    testAudio.pause();
    testAudio = null;
  }
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "生成中...";
  try {
    const res = await fetch("/api/voices/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voice: voiceName }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "試聴音声の生成に失敗しました");
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    testAudio = new Audio(url);
    btn.textContent = "再生中...";
    testAudio.onended = () => {
      btn.textContent = originalText;
      btn.disabled = false;
    };
    testAudio.onerror = () => {
      btn.textContent = originalText;
      btn.disabled = false;
    };
    await testAudio.play();
  } catch (e) {
    showToast(e.message);
    btn.textContent = originalText;
    btn.disabled = false;
  }
}

async function deleteVoice(voiceName) {
  if (!confirm(`本当に声「${voiceName}」を削除しますか？`)) return;
  try {
    const res = await fetch(`/api/voices/${encodeURIComponent(voiceName)}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "削除に失敗しました");
    }
    showToast(`声「${voiceName}」を削除しました`);
    await loadVoices();
    await loadVoiceManageList();
  } catch (e) {
    showToast(e.message);
  }
}

if (els.vtabUpload && els.vtabId) {
  els.vtabUpload.addEventListener("click", () => {
    els.vtabUpload.classList.add("is-active");
    els.vtabId.classList.remove("is-active");
    if (els.formCloneAudio) els.formCloneAudio.classList.remove("is-hidden");
    if (els.formLinkId) els.formLinkId.classList.add("is-hidden");
  });
  els.vtabId.addEventListener("click", () => {
    els.vtabId.classList.add("is-active");
    els.vtabUpload.classList.remove("is-active");
    if (els.formLinkId) els.formLinkId.classList.remove("is-hidden");
    if (els.formCloneAudio) els.formCloneAudio.classList.add("is-hidden");
  });
}

if (els.formCloneAudio) {
  els.formCloneAudio.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = els.cloneVoiceName.value.trim();
    const file = els.cloneAudioFile.files[0];
    const refText = els.cloneRefText ? els.cloneRefText.value.trim() : "";
    const avatarSelectVal = els.cloneAvatarSelect ? els.cloneAvatarSelect.value : "";
    const avatarFile = els.cloneAvatarFile && els.cloneAvatarFile.files ? els.cloneAvatarFile.files[0] : null;

    if (!name || !file) {
      showToast("声の名前と音声ファイルは必須です");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("audio", file);
    if (refText) formData.append("ref_text", refText);
    if (avatarFile) formData.append("avatar_file", avatarFile);
    else if (avatarSelectVal) formData.append("avatar", avatarSelectVal);

    els.submitCloneBtn.disabled = true;
    els.submitCloneBtn.classList.add("is-loading");
    if (els.cloneStatus) els.cloneStatus.textContent = "⏳ Fish Audio API でクローン生成中...";

    try {
      const res = await fetch("/api/voices", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "クローン作成に失敗しました");

      const hasAvatar = Boolean(data.avatar);
      if (els.cloneStatus) {
        els.cloneStatus.textContent = hasAvatar && !data.idle_video_url
          ? "✓ 登録完了！待機映像をバックグラウンドで生成中..."
          : "✓ クローン作成が完了しました！";
      }
      showToast(hasAvatar ? `声「${name}」と画像「${data.avatar}」を登録しました！` : `新しい声「${name}」を登録しました！`);
      els.cloneVoiceName.value = "";
      els.cloneAudioFile.value = "";
      if (els.cloneRefText) els.cloneRefText.value = "";
      if (els.cloneAvatarFile) els.cloneAvatarFile.value = "";
      await loadAvatarSources();
      await loadVoices();
      await loadVoiceManageList();
      els.voice.value = name;
      localStorage.setItem(STORAGE_KEY, name);
      await syncAvatarWithVoice(name, { silent: true });
    } catch (err) {
      if (els.cloneStatus) els.cloneStatus.textContent = `❌ エラー: ${err.message}`;
      showToast(err.message);
    } finally {
      els.submitCloneBtn.disabled = false;
      els.submitCloneBtn.classList.remove("is-loading");
    }
  });
}

if (els.formLinkId) {
  els.formLinkId.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = els.linkVoiceName.value.trim();
    const voiceId = els.linkVoiceId.value.trim();
    const avatarSelectVal = els.linkAvatarSelect ? els.linkAvatarSelect.value : "";
    const avatarFile = els.linkAvatarFile && els.linkAvatarFile.files ? els.linkAvatarFile.files[0] : null;

    if (!name || !voiceId) {
      showToast("声の名前とReference IDを入力してください");
      return;
    }

    els.submitLinkBtn.disabled = true;
    if (els.linkStatus) els.linkStatus.textContent = "⏳ 登録中...";

    try {
      let res;
      if (avatarFile) {
        const fd = new FormData();
        fd.append("name", name);
        fd.append("id", voiceId);
        fd.append("avatar_file", avatarFile);
        res = await fetch("/api/voices", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/voices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, id: voiceId, avatar: avatarSelectVal }),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "登録に失敗しました");

      const hasAvatar = Boolean(data.avatar);
      if (els.linkStatus) {
        els.linkStatus.textContent = hasAvatar && !data.idle_video_url
          ? "✓ 登録完了！待機映像をバックグラウンドで生成中..."
          : "✓ 登録しました！";
      }
      showToast(hasAvatar ? `声「${name}」と画像「${data.avatar}」を登録しました！` : `声「${name}」を登録しました！`);
      els.linkVoiceName.value = "";
      els.linkVoiceId.value = "";
      if (els.linkAvatarFile) els.linkAvatarFile.value = "";
      await loadAvatarSources();
      await loadVoices();
      await loadVoiceManageList();
      els.voice.value = name;
      localStorage.setItem(STORAGE_KEY, name);
      await syncAvatarWithVoice(name, { silent: true });
    } catch (err) {
      if (els.linkStatus) els.linkStatus.textContent = `❌ エラー: ${err.message}`;
      showToast(err.message);
    } finally {
      els.submitLinkBtn.disabled = false;
    }
  });
}

if (els.manageVoicesBtn) els.manageVoicesBtn.addEventListener("click", openVoiceDialog);
if (els.closeVoiceDialogBtn && els.voiceDialog) els.closeVoiceDialogBtn.addEventListener("click", () => els.voiceDialog.close());

/* ---------- 一気通貫 分身AI作成ウィザード（写真撮影・録音・アンケート） ---------- */

(function initSetupWizard() {
  const openBtn = $("open-wizard-btn");
  const dialog = $("wizard-dialog");
  const closeBtn = $("close-wizard-btn");
  if (!openBtn || !dialog) return;

  const stepPills = Array.from(dialog.querySelectorAll(".wstep-pill"));
  const panels = [1, 2, 3].map((n) => $(`wizard-step-${n}`));

  const wizVideo = $("wiz-video");
  const wizPhotoPreview = $("wiz-photo-preview");
  const wizCanvas = $("wiz-canvas");
  const camSelect = $("wiz-camera-select");
  const startCamBtn = $("wiz-start-cam-btn");
  const captureBtn = $("wiz-capture-btn");
  const retakeBtn = $("wiz-retake-btn");
  const photoFileInput = $("wiz-photo-file");
  const step1Status = $("wiz-step1-status");
  const next1Btn = $("wiz-next-1-btn");

  const recBtn = $("wiz-rec-btn");
  const recTimer = $("wiz-rec-timer");
  const audioFileInput = $("wiz-audio-file");
  const audioPreview = $("wiz-audio-preview");
  const back2Btn = $("wiz-back-2-btn");
  const step2Status = $("wiz-step2-status");
  const next2Btn = $("wiz-next-2-btn");

  const back3Btn = $("wiz-back-3-btn");
  const submitStatus = $("wiz-submit-status");
  const submitBtn = $("wiz-submit-btn");

  let camStream = null;
  let capturedPhotoBlob = null;
  let capturedPhotoName = "photo.png";

  let wizRecStream = null;
  let wizMediaRec = null;
  let wizAudioChunks = [];
  let recordedAudioBlob = null;
  let recordedAudioName = "voice.webm";
  let recTimerId = null;
  let recStartMs = 0;

  function stopCamera() {
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
    if (wizVideo) wizVideo.srcObject = null;
    if (captureBtn) captureBtn.disabled = true;
  }

  function stopWizAudioRec() {
    if (wizMediaRec && wizMediaRec.state === "recording") {
      wizMediaRec.stop();
    }
    if (recTimerId) {
      clearInterval(recTimerId);
      recTimerId = null;
    }
  }

  function goToStep(stepNum) {
    stepPills.forEach((p) => {
      p.classList.toggle("is-active", Number(p.dataset.wstep) === stepNum);
    });
    panels.forEach((panel, idx) => {
      if (panel) panel.classList.toggle("is-hidden", idx + 1 !== stepNum);
    });
    if (stepNum === 1 && !capturedPhotoBlob && !camStream) {
      startCamera();
    }
    if (stepNum !== 1) {
      stopCamera();
    }
  }

  async function refreshCameraList(selectedId = "") {
    if (!camSelect || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      const prev = selectedId || camSelect.value;
      camSelect.innerHTML = '<option value="">📷 カメラを自動選択</option>';
      videoInputs.forEach((d, idx) => {
        const opt = document.createElement("option");
        opt.value = d.deviceId;
        opt.textContent = d.label || `カメラ ${idx + 1}`;
        camSelect.appendChild(opt);
      });
      if (prev && videoInputs.some((d) => d.deviceId === prev)) {
        camSelect.value = prev;
      }
    } catch (_) { }
  }

  async function startCamera(deviceId = "") {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (step1Status) step1Status.textContent = "⚠️ カメラが使えないため画像ファイルを選択してください（localhost/httpsが必要）";
      return;
    }
    const targetId = deviceId || (camSelect ? camSelect.value : "");
    try {
      stopCamera();
      if (targetId) {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: targetId } } });
      } else {
        try {
          camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } });
        } catch (_) {
          camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        }
      }
      wizVideo.srcObject = camStream;
      wizVideo.style.display = "block";
      wizPhotoPreview.style.display = "none";
      captureBtn.disabled = false;
      retakeBtn.style.display = "none";
      const activeTrack = camStream.getVideoTracks()[0];
      const activeId = activeTrack && activeTrack.getSettings ? activeTrack.getSettings().deviceId : "";
      await refreshCameraList(targetId || activeId || "");
      if (step1Status) step1Status.textContent = "📷 カメラ準備完了";
    } catch (err) {
      await refreshCameraList();
      const reason = err && err.name ? `${err.name}: ${err.message}` : String(err);
      console.warn("Camera error:", reason);
      if (step1Status) {
        if (err && err.name === "NotFoundError") {
          step1Status.textContent = "⚠️ カメラが認識されていません（画像ファイル選択も使えます）";
        } else if (err && err.name === "NotAllowedError") {
          step1Status.textContent = "⚠️ ブラウザのカメラ許可が拒否されています（アドレスバー左の🔒から許可してください）";
        } else {
          step1Status.textContent = `⚠️ カメラ起動失敗 (${err.name || "Error"})`;
        }
      }
    }
  }

  openBtn.addEventListener("click", () => {
    capturedPhotoBlob = null;
    recordedAudioBlob = null;
    if (wizPhotoPreview) wizPhotoPreview.style.display = "none";
    if (wizVideo) wizVideo.style.display = "block";
    if (audioPreview) {
      audioPreview.style.display = "none";
      audioPreview.removeAttribute("src");
    }
    if (recTimer) recTimer.textContent = "0:00";
    if (step1Status) step1Status.textContent = "";
    if (step2Status) step2Status.textContent = "";
    if (submitStatus) submitStatus.textContent = "";
    goToStep(1);
    dialog.showModal();
  });

  function closeWizard() {
    stopCamera();
    stopWizAudioRec();
    if (wizRecStream) {
      wizRecStream.getTracks().forEach((t) => t.stop());
      wizRecStream = null;
    }
    dialog.close();
  }

  if (closeBtn) closeBtn.addEventListener("click", closeWizard);
  dialog.addEventListener("close", () => {
    stopCamera();
    stopWizAudioRec();
  });

  stepPills.forEach((p) => {
    p.addEventListener("click", () => goToStep(Number(p.dataset.wstep)));
  });

  if (startCamBtn) startCamBtn.addEventListener("click", () => startCamera());
  if (camSelect) {
    camSelect.addEventListener("change", () => {
      capturedPhotoBlob = null;
      startCamera(camSelect.value);
    });
  }

  if (captureBtn) {
    captureBtn.addEventListener("click", () => {
      if (!wizVideo || !wizVideo.videoWidth) return;
      wizCanvas.width = wizVideo.videoWidth;
      wizCanvas.height = wizVideo.videoHeight;
      const ctx = wizCanvas.getContext("2d");
      // プレビューと同じく左右反転を元に戻して自然向きに保存
      ctx.save();
      ctx.translate(wizCanvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(wizVideo, 0, 0, wizCanvas.width, wizCanvas.height);
      ctx.restore();
      wizCanvas.toBlob((blob) => {
        if (!blob) return;
        capturedPhotoBlob = blob;
        capturedPhotoName = `capture_${Date.now()}.png`;
        wizPhotoPreview.src = URL.createObjectURL(blob);
        wizPhotoPreview.style.display = "block";
        wizVideo.style.display = "none";
        retakeBtn.style.display = "inline-flex";
        captureBtn.disabled = true;
        stopCamera();
        if (step1Status) step1Status.textContent = "✓ 写真を撮影しました！";
      }, "image/png");
    });
  }

  if (retakeBtn) {
    retakeBtn.addEventListener("click", () => {
      capturedPhotoBlob = null;
      startCamera();
    });
  }

  if (photoFileInput) {
    photoFileInput.addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      capturedPhotoBlob = f;
      capturedPhotoName = f.name || "photo.png";
      wizPhotoPreview.src = URL.createObjectURL(f);
      wizPhotoPreview.style.display = "block";
      wizVideo.style.display = "none";
      retakeBtn.style.display = "inline-flex";
      stopCamera();
      if (step1Status) step1Status.textContent = `✓ 「${f.name}」を選択しました`;
    });
  }

  if (next1Btn) {
    next1Btn.addEventListener("click", () => {
      if (!capturedPhotoBlob) {
        showToast("まず顔写真を撮影（または選択）してください");
        return;
      }
      goToStep(2);
    });
  }

  if (recBtn) {
    recBtn.addEventListener("click", async () => {
      if (wizMediaRec && wizMediaRec.state === "recording") {
        stopWizAudioRec();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast("マイクが利用できません。音声ファイルを選択してください。");
        return;
      }
      try {
        wizRecStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        wizAudioChunks = [];
        const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
        wizMediaRec = mimeType ? new MediaRecorder(wizRecStream, { mimeType }) : new MediaRecorder(wizRecStream);
        wizMediaRec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) wizAudioChunks.push(ev.data);
        };
        wizMediaRec.onstop = () => {
          if (wizRecStream) {
            wizRecStream.getTracks().forEach((t) => t.stop());
            wizRecStream = null;
          }
          if (recTimerId) {
            clearInterval(recTimerId);
            recTimerId = null;
          }
          recBtn.textContent = "🎙️ 録り直す";
          if (wizAudioChunks.length) {
            recordedAudioBlob = new Blob(wizAudioChunks, { type: wizMediaRec.mimeType || "audio/webm" });
            recordedAudioName = `rec_${Date.now()}.webm`;
            audioPreview.src = URL.createObjectURL(recordedAudioBlob);
            audioPreview.style.display = "block";
            if (step2Status) step2Status.textContent = "✓ 音声を録音しました！再生して確認できます";
          }
        };
        recStartMs = Date.now();
        recTimer.textContent = "0:00";
        recTimerId = setInterval(() => {
          const sec = Math.floor((Date.now() - recStartMs) / 1000);
          recTimer.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
        }, 250);
        wizMediaRec.start();
        recBtn.textContent = "⏹️ 録音ストップ";
        if (step2Status) step2Status.textContent = "🔴 録音中... 10〜20秒ほど話してください";
      } catch (err) {
        showToast("マイクを起動できませんでした: " + err.message);
      }
    });
  }

  if (audioFileInput) {
    audioFileInput.addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      recordedAudioBlob = f;
      recordedAudioName = f.name || "voice.wav";
      audioPreview.src = URL.createObjectURL(f);
      audioPreview.style.display = "block";
      if (step2Status) step2Status.textContent = `✓ 「${f.name}」を選択しました`;
    });
  }

  if (back2Btn) back2Btn.addEventListener("click", () => goToStep(1));
  if (next2Btn) {
    next2Btn.addEventListener("click", () => {
      if (wizMediaRec && wizMediaRec.state === "recording") {
        showToast("録音を停止してから次へ進んでください");
        return;
      }
      if (!recordedAudioBlob) {
        showToast("まず声を録音（または音声ファイルを選択）してください");
        return;
      }
      goToStep(3);
    });
  }

  if (back3Btn) back3Btn.addEventListener("click", () => goToStep(2));

  if (submitBtn) {
    submitBtn.addEventListener("click", async () => {
      const nameVal = ($("wiz-name") ? $("wiz-name").value : "").trim();
      if (!nameVal) {
        showToast("お名前を入力してください");
        if ($("wiz-name")) $("wiz-name").focus();
        return;
      }
      if (!capturedPhotoBlob) {
        showToast("Step 1 の顔写真が未撮影です");
        goToStep(1);
        return;
      }
      if (!recordedAudioBlob) {
        showToast("Step 2 の音声が未録音です");
        goToStep(2);
        return;
      }

      const fd = new FormData();
      fd.append("photo", capturedPhotoBlob, capturedPhotoName);
      fd.append("audio", recordedAudioBlob, recordedAudioName);
      fd.append("name", nameVal);
      fd.append("nickname", ($("wiz-nickname") ? $("wiz-nickname").value : "").trim());
      fd.append("first_person", $("wiz-first-person") ? $("wiz-first-person").value : "私");
      fd.append("tone", $("wiz-tone") ? $("wiz-tone").value : "");
      fd.append("personality", ($("wiz-personality") ? $("wiz-personality").value : "").trim());
      fd.append("favorites", ($("wiz-favorites") ? $("wiz-favorites").value : "").trim());
      fd.append("catchphrase", ($("wiz-catchphrase") ? $("wiz-catchphrase").value : "").trim());
      fd.append("holiday", ($("wiz-holiday") ? $("wiz-holiday").value : "").trim());

      submitBtn.disabled = true;
      submitBtn.classList.add("is-loading");
      if (submitStatus) submitStatus.textContent = "⏳ 音声クローン作成＆人格・待機映像を生成中...";

      try {
        const res = await fetch("/api/wizard/create", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "作成に失敗しました");

        currentPersonaId = data.persona.id;
        localStorage.setItem("mirai-voice:current-persona", currentPersonaId);
        localStorage.setItem(STORAGE_KEY, data.voice_name);

        await loadAvatarSources();
        await loadVoices();
        await loadPersonas();

        if (els.voice) els.voice.value = data.voice_name;
        if (els.avatarSourceSelect) els.avatarSourceSelect.value = data.avatar;
        if (els.mainAvatarImg) els.mainAvatarImg.src = `/avatars/${encodeURIComponent(data.avatar)}`;
        setMainIdleVideo(data.state ? (data.state.idle_video_urls || data.state.idle_video_url) : null);
        if (avatarBC && data.state) {
          avatarBC.postMessage({ type: "state_update", state: data.state });
        }

        closeWizard();
        showToast(`🎉 「${data.persona.name}」の分身AIが完成しました！待機映像も自動で準備されます`);
      } catch (err) {
        if (submitStatus) submitStatus.textContent = `❌ ${err.message}`;
        showToast(err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove("is-loading");
      }
    });
  }
})();


/* ---------- イベントリスナー ---------- */

function updateSpeed() {
  els.speedValue.textContent = `${Number(els.speed.value).toFixed(1)}x`;
  setRangeFill(els.speed);
}

function updateCharCount() {
  const len = els.ttsText.value.length;
  els.charCount.textContent = `${len} / ${maxLength}`;
  els.charCount.classList.toggle("is-near", len > maxLength * 0.9);
}

els.chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!els.sendChatBtn.disabled) sendChat();
  }
});
els.sendChatBtn.addEventListener("click", sendChat);

els.ttsText.addEventListener("input", updateCharCount);
els.ttsText.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    if (!els.speakBtn.disabled) speakTts();
  }
});
els.speakBtn.addEventListener("click", speakTts);

els.speed.addEventListener("input", updateSpeed);
els.voice.addEventListener("change", () => {
  localStorage.setItem(STORAGE_KEY, els.voice.value);
  syncAvatarWithVoice(els.voice.value);
  refreshFillerClips({ trigger: true });
});
els.playBtn.addEventListener("click", togglePlay);
els.clearHistory.addEventListener("click", clearHistory);
window.addEventListener("resize", resizeCanvas);

/* ---------- 展示進行（エンディング質問 & 2択アンケート・リアルタイム統計） ---------- */

const ENDING_TURNS_KEY = "mirai-voice:ending-turns";
const ENDING_QUESTION_DEFAULT = "分身で永遠を生きる？今を生き切る？あなたはどちらを選びますか。";
let visitorTurnCount = 0;
let endingTriggerTurns = (() => {
  const saved = localStorage.getItem(ENDING_TURNS_KEY);
  const n = saved !== null ? Number(saved) : 3;
  return Number.isFinite(n) && n >= 0 ? n : 3;
})();
let endingActive = false;
let endingVotedThisSession = false;
let latestSurveyStats = { eternal: 0, now: 0, total: 0, eternal_pct: 0, now_pct: 0 };

if (els.chatMessages) {
  els.chatMessages.addEventListener("click", (e) => {
    const chip = e.target.closest(".prompt-hint-chip");
    if (!chip) return;
    const promptText = chip.getAttribute("data-prompt") || chip.textContent.trim();
    if (!promptText || (els.sendChatBtn && els.sendChatBtn.disabled)) return;
    els.chatInput.value = promptText;
    sendChat();
  });
}

async function playExhibitionClip(kind, { showBubble = false, bubbleTitle = "" } = {}) {
  const pName = getActiveDisplayPersonaName();
  const voice = els.voice ? els.voice.value : "";
  const source = els.avatarSourceSelect ? els.avatarSourceSelect.value : "";
  const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";
  const useAvatarVideo = els.enableAvatarVideoToggle ? els.enableAvatarVideoToggle.checked : true;
  if (!voice) return null;

  try {
    const res = await fetch("/api/exhibition/clip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        voice,
        source,
        tts_provider: ttsProvider,
        avatar_mode: useAvatarVideo,
        persona_name: pName,
      }),
    });
    const data = await res.json();
    if (!res.ok) return null;

    if (showBubble && data.text && els.chatMessages) {
      const b = document.createElement("div");
      b.className = "chat-bubble chat-bubble-ai";
      b.innerHTML = bubbleTitle
        ? `<p><strong>${escapeHtml(bubbleTitle)}</strong><br>${escapeHtml(data.text)}</p>`
        : `<p>${escapeHtml(data.text)}</p>`;
      els.chatMessages.append(b);
      els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    }

    if (data.video_url) {
      playMainPreviewVideo(data.video_url);
      if (avatarBC) {
        avatarBC.postMessage({
          type: "exhibit_clip",
          kind,
          text: data.text,
          video_url: data.video_url,
          persona_name: pName,
        });
      }
    } else if (data.audio_base64) {
      const mime = data.audio_mime || "audio/mpeg";
      const byteChars = atob(data.audio_base64);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
      const blob = new Blob([new Uint8Array(byteNums)], { type: mime });
      const url = URL.createObjectURL(blob);
      ensureAudioGraph();
      audioQueue.enqueue({ url, text: data.text || "" });
    }
    return data;
  } catch (err) {
    console.warn("展示クリップ再生失敗:", kind, err);
    return null;
  }
}

function getActiveDisplayPersonaName() {
  if (currentPersonaId === "taku") return "AI拓";
  const cur = personasList.find((p) => p.id === currentPersonaId);
  return cur ? `AI${cur.nickname || cur.name}` : "AI拓";
}

function updateExhibitionBarUI() {
  if (els.endingTurnsSelect) {
    const valStr = String(endingTriggerTurns);
    if (Array.from(els.endingTurnsSelect.options).some((o) => o.value === valStr)) {
      els.endingTurnsSelect.value = valStr;
    }
  }
  if (els.visitorTurnBadge) {
    if (endingTriggerTurns > 0) {
      els.visitorTurnBadge.textContent = `🎭 ${visitorTurnCount} / ${endingTriggerTurns} 往復`;
    } else {
      els.visitorTurnBadge.textContent = `🎭 ${visitorTurnCount} 往復 (手動)`;
    }
  }
  if (els.miniSurveyTotal) {
    els.miniSurveyTotal.textContent = String(latestSurveyStats.total || 0);
  }
}

async function fetchSurveyStats() {
  try {
    const res = await fetch("/api/survey/stats");
    if (!res.ok) return latestSurveyStats;
    const stats = await res.json();
    latestSurveyStats = stats;
    updateExhibitionBarUI();
    return stats;
  } catch (_) {
    return latestSurveyStats;
  }
}

function renderSurveyStats(stats, pickedChoice = null, { showThanks = false } = {}) {
  if (!stats) return;
  latestSurveyStats = stats;
  updateExhibitionBarUI();

  const total = Number(stats.total || 0);
  const eternal = Number(stats.eternal || 0);
  const nowCnt = Number(stats.now || 0);
  const eternalPct = total > 0 ? Number(stats.eternal_pct || 0) : 0;
  const nowPct = total > 0 ? Number(stats.now_pct || 0) : 0;

  if (els.statsBarEternal) {
    els.statsBarEternal.style.width = total > 0 ? `${eternalPct}%` : "50%";
  }
  if (els.statsBarNow) {
    els.statsBarNow.style.width = total > 0 ? `${nowPct}%` : "50%";
  }
  if (els.statEternalPct) els.statEternalPct.textContent = `${eternalPct.toFixed(1)}%`;
  if (els.statEternalCount) els.statEternalCount.textContent = `${eternal} 票`;
  if (els.statNowPct) els.statNowPct.textContent = `${nowPct.toFixed(1)}%`;
  if (els.statNowCount) els.statNowCount.textContent = `${nowCnt} 票`;
  if (els.statTotalBadge) els.statTotalBadge.textContent = `👥 累計回答数: ${total} 人`;

  if (els.statCardEternal) els.statCardEternal.classList.toggle("is-picked", pickedChoice === "eternal");
  if (els.statCardNow) els.statCardNow.classList.toggle("is-picked", pickedChoice === "now");

  if (els.surveyThanksBanner) {
    if (showThanks && pickedChoice) {
      const label = pickedChoice === "eternal" ? "分身で永遠を生きる" : "今を生き切る";
      els.surveyThanksBanner.textContent = `✨ ご回答ありがとうございました！（あなたの選択：「${label}」）`;
      els.surveyThanksBanner.classList.remove("is-hidden");
    } else {
      els.surveyThanksBanner.classList.add("is-hidden");
    }
  }
}

function openSurveyOverlay(mode = "vote", pickedChoice = null) {
  if (!els.endingSurveyOverlay) return;
  const pName = getActiveDisplayPersonaName();
  if (els.surveyEyebrow) {
    els.surveyEyebrow.textContent =
      mode === "stats" ? "📊 来場者アンケート リアルタイム統計" : `✨ ${pName}からの最後の質問`;
  }
  if (els.surveyChoiceGrid) {
    els.surveyChoiceGrid.classList.toggle("is-hidden", mode !== "vote");
  }
  if (els.surveyStatsView) {
    els.surveyStatsView.classList.toggle("is-hidden", mode !== "stats");
  }
  if (els.surveyBackToVoteBtn) {
    els.surveyBackToVoteBtn.classList.toggle("is-hidden", mode !== "stats" || endingVotedThisSession);
  }
  if (mode === "stats") {
    renderSurveyStats(latestSurveyStats, pickedChoice, { showThanks: Boolean(pickedChoice) });
  }
  els.endingSurveyOverlay.classList.remove("is-hidden");
}

function closeSurveyOverlay() {
  if (els.endingSurveyOverlay) {
    els.endingSurveyOverlay.classList.add("is-hidden");
  }
}

function waitForMainPlaybackIdle(maxWaitMs = 18000) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const check = () => {
      const videoBusy = Boolean(isPlayingMainVideo || mainVideoQueue.length > 0);
      const audioBusy = Boolean(audioQueue && audioQueue.isPlaying);
      if ((!videoBusy && !audioBusy) || Date.now() - startedAt >= maxWaitMs) {
        resolve();
        return;
      }
      setTimeout(check, 220);
    };
    check();
  });
}

function handleVisitorTurnCompleted({ waitPlayback = true, pendingChain = null, turnSeq = null } = {}) {
  visitorTurnCount += 1;
  updateExhibitionBarUI();

  if (endingTriggerTurns <= 0 || endingActive) return;
  if (visitorTurnCount < endingTriggerTurns) return;

  const expectedSeq = turnSeq !== null ? turnSeq : chatTurnSeq;
  (async () => {
    if (pendingChain) {
      try { await pendingChain; } catch (_) { }
    }
    if (waitPlayback) {
      await waitForMainPlaybackIdle(18000);
    }
    if (expectedSeq !== chatTurnSeq || endingActive) return;
    await new Promise((r) => setTimeout(r, 650));
    if (expectedSeq !== chatTurnSeq || endingActive) return;
    startEndingSequence();
  })();
}

async function startEndingSequence() {
  if (endingActive) {
    openSurveyOverlay(endingVotedThisSession ? "stats" : "vote");
    return;
  }
  endingActive = true;
  endingVotedThisSession = false;

  const pName = getActiveDisplayPersonaName();
  const voice = els.voice ? els.voice.value : "";
  const source = els.avatarSourceSelect ? els.avatarSourceSelect.value : "";
  const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";
  const useAvatarVideo = els.enableAvatarVideoToggle ? els.enableAvatarVideoToggle.checked : true;

  if (els.triggerEndingBtn) {
    els.triggerEndingBtn.disabled = true;
    els.triggerEndingBtn.textContent = "⏳ 最後の質問を準備中...";
  }

  // チャット欄に特別なエンディング吹き出しを追加
  const endingBubble = document.createElement("div");
  endingBubble.className = "chat-bubble chat-bubble-ending";
  endingBubble.innerHTML = `<p><strong>✨ ${escapeHtml(pName)}からの最後の質問</strong><br>${escapeHtml(ENDING_QUESTION_DEFAULT)}</p>`;
  if (els.chatMessages) {
    els.chatMessages.append(endingBubble);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }

  try {
    const res = await fetch("/api/ending/clip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        voice,
        source,
        tts_provider: ttsProvider,
        avatar_mode: useAvatarVideo,
        persona_name: pName,
      }),
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "エンディング質問の生成に失敗しました");

    const stats = await fetchSurveyStats();

    if (data.video_url) {
      playMainPreviewVideo(data.video_url);
      if (avatarBC) {
        avatarBC.postMessage({
          type: "ending_start",
          text: data.text || ENDING_QUESTION_DEFAULT,
          video_url: data.video_url,
          persona_name: pName,
          stats,
        });
      }
      // 話し終わってから投票オーバーレイを自動で表示（最大10秒の安全タイマー付き）
      await new Promise((r) => setTimeout(r, 300));
      await waitForMainPlaybackIdle(10000);
    } else if (data.audio_base64) {
      const mime = data.audio_mime || "audio/mpeg";
      const byteChars = atob(data.audio_base64);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
      const blob = new Blob([new Uint8Array(byteNums)], { type: mime });
      const url = URL.createObjectURL(blob);
      ensureAudioGraph();
      audioQueue.enqueue({ url, text: data.text || ENDING_QUESTION_DEFAULT });
      if (avatarBC) {
        avatarBC.postMessage({
          type: "ending_start",
          text: data.text || ENDING_QUESTION_DEFAULT,
          video_url: null,
          persona_name: pName,
          stats,
        });
      }
      await new Promise((r) => setTimeout(r, 300));
      await waitForMainPlaybackIdle(10000);
    }

    if (endingActive && !endingVotedThisSession) {
      openSurveyOverlay("vote");
      if (avatarBC) {
        avatarBC.postMessage({
          type: "ending_show_poll",
          persona_name: pName,
          stats: latestSurveyStats,
        });
      }
    }
  } catch (err) {
    console.warn("エンディング演出エラー:", err);
    showToast(err.message || "最後の質問の再生に失敗しました（投票画面を表示します）");
    await fetchSurveyStats();
    openSurveyOverlay("vote");
    if (avatarBC) {
      avatarBC.postMessage({
        type: "ending_show_poll",
        persona_name: pName,
        stats: latestSurveyStats,
      });
    }
  } finally {
    if (els.triggerEndingBtn) {
      els.triggerEndingBtn.disabled = false;
      els.triggerEndingBtn.textContent = "🎬 最後の質問へ";
    }
  }
}

async function submitSurveyVote(choice) {
  if (!choice) return;
  if (els.voteEternalBtn) els.voteEternalBtn.disabled = true;
  if (els.voteNowBtn) els.voteNowBtn.disabled = true;

  try {
    const res = await fetch("/api/survey/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        choice,
        persona_id: currentPersonaId,
      }),
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "投票の記録に失敗しました");

    endingVotedThisSession = true;
    renderSurveyStats(data.stats, choice, { showThanks: true });
    openSurveyOverlay("stats", choice);

    if (avatarBC) {
      avatarBC.postMessage({
        type: "survey_updated",
        stats: data.stats,
        pickedChoice: choice,
        openOverlay: true,
      });
    }
    // 選んだ答えに応じたAI拓からの締めのひとこと（0秒キャッシュ動画）を再生
    playExhibitionClip(choice === "eternal" ? "outro_eternal" : "outro_now");
  } catch (err) {
    showToast(err.message || "投票に失敗しました");
  } finally {
    if (els.voteEternalBtn) els.voteEternalBtn.disabled = false;
    if (els.voteNowBtn) els.voteNowBtn.disabled = false;
  }
}

function resetVisitorSession({ broadcast = true } = {}) {
  bargeInStopAll();
  visitorTurnCount = 0;
  endingActive = false;
  endingVotedThisSession = false;
  chatHistory = [];
  closeSurveyOverlay();
  updateExhibitionBarUI();

  if (els.chatMessages) {
    els.chatMessages.innerHTML = `
      <div class="chat-bubble chat-bubble-ai welcome-msg">
        <p>こんにちは！話しかけてくれたら、設定された人格で考えて本人の声と顔で答えるよ。</p>
        <div class="prompt-hint-chips" aria-label="おすすめの質問例">
          <button class="prompt-hint-chip" type="button" data-prompt="おすすめのラーメン教えて！">🍜 おすすめのラーメンは？</button>
          <button class="prompt-hint-chip" type="button" data-prompt="普段の趣味は何？">🎮 趣味は何？</button>
          <button class="prompt-hint-chip" type="button" data-prompt="英語で自己紹介してみて！">🌍 英語で話してみて</button>
        </div>
      </div>
    `;
  }
  if (els.nowPlaying) {
    els.nowPlaying.textContent = "メッセージを送信するか話しかけてください";
  }
  if (broadcast && avatarBC) {
    avatarBC.postMessage({ type: "visitor_reset" });
  }
  showToast("🔄 次の来場者向けに会話をリセットしました");
}

if (els.endingTurnsSelect) {
  els.endingTurnsSelect.addEventListener("change", () => {
    endingTriggerTurns = Number(els.endingTurnsSelect.value) || 0;
    localStorage.setItem(ENDING_TURNS_KEY, String(endingTriggerTurns));
    updateExhibitionBarUI();
  });
}
if (els.triggerEndingBtn) {
  els.triggerEndingBtn.addEventListener("click", () => startEndingSequence());
}
if (els.openSurveyStatsBtn) {
  els.openSurveyStatsBtn.addEventListener("click", async () => {
    const stats = await fetchSurveyStats();
    renderSurveyStats(stats, null, { showThanks: false });
    openSurveyOverlay("stats", null);
  });
}
if (els.resetVisitorBtn) {
  els.resetVisitorBtn.addEventListener("click", () => resetVisitorSession({ broadcast: true }));
}
if (els.surveyCloseBtn) {
  els.surveyCloseBtn.addEventListener("click", () => {
    closeSurveyOverlay();
    if (endingVotedThisSession) endingActive = false;
  });
}
if (els.voteEternalBtn) {
  els.voteEternalBtn.addEventListener("click", () => submitSurveyVote("eternal"));
}
if (els.voteNowBtn) {
  els.voteNowBtn.addEventListener("click", () => submitSurveyVote("now"));
}
if (els.surveyNextVisitorBtn) {
  els.surveyNextVisitorBtn.addEventListener("click", () => resetVisitorSession({ broadcast: true }));
}
if (els.surveyBackToVoteBtn) {
  els.surveyBackToVoteBtn.addEventListener("click", () => openSurveyOverlay("vote"));
}
if (els.prepareExhibitionBtn) {
  els.prepareExhibitionBtn.addEventListener("click", async () => {
    const voice = els.voice ? els.voice.value : "";
    const source = els.avatarSourceSelect ? els.avatarSourceSelect.value : "";
    const ttsProvider = els.ttsProviderSelect ? els.ttsProviderSelect.value : "fish";
    els.prepareExhibitionBtn.disabled = true;
    try {
      const res = await fetch("/api/exhibition/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice, source, tts_provider: ttsProvider }),
      });
      const data = await res.json();
      showToast(data.message || "⚡ 演出動画（最後の質問・投票お礼2種）の事前生成を開始しました！");
    } catch (err) {
      showToast("事前生成の開始に失敗しました: " + err.message);
    } finally {
      setTimeout(() => {
        if (els.prepareExhibitionBtn) els.prepareExhibitionBtn.disabled = false;
      }, 2000);
    }
  });
}
if (els.surveyResetStatsBtn) {
  els.surveyResetStatsBtn.addEventListener("click", async () => {
    if (!confirm("これまでのアンケート集計データをすべて 0 に初期化しますか？")) return;
    try {
      const res = await fetch("/api/survey/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "初期化に失敗しました");
      renderSurveyStats(data.stats, null, { showThanks: false });
      if (avatarBC) {
        avatarBC.postMessage({ type: "survey_updated", stats: data.stats, pickedChoice: null, openOverlay: false });
      }
      showToast("アンケート統計を 0 に初期化しました");
    } catch (err) {
      showToast(err.message);
    }
  });
}

/* ---------- 人格コピー作成インタビュアー ---------- */

const IV_STORAGE_KEY = "mirai-voice:interview-sessions:v1";
const ivSessionsByPersona = (() => {
  try {
    const raw = localStorage.getItem(IV_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
})(); // personId -> { history, uiItems, phase, chatSamples, resultText, resultVisible }
let ivActivePersonaId = null;
let ivSessionSeq = 0;
let ivHistory = []; // { role: "user" | "model", text: string }
let ivUiItems = []; // { role: "user" | "model" | "system", text: string }
let ivPhase = "interview"; // "interview" | "roleplay"
let ivBusy = false;
let ivRecording = false;
let ivMediaRecorder = null;
let ivAudioChunks = [];

function persistInterviewSessions() {
  try {
    localStorage.setItem(IV_STORAGE_KEY, JSON.stringify(ivSessionsByPersona));
  } catch (_) { }
}

function deleteSavedInterviewSession(personId) {
  if (!personId) return;
  delete ivSessionsByPersona[personId];
  persistInterviewSessions();
}

function getInterviewTargetDisplay() {
  const cur = personasList.find((p) => p.id === currentPersonaId);
  if (!cur) return "市川 拓 (たく)";
  return cur.nickname && cur.nickname !== cur.name ? `${cur.name} (${cur.nickname})` : cur.name;
}

function updateInterviewTargetBadge() {
  if (els.ivTargetBadge) {
    els.ivTargetBadge.textContent = `👤 対象: ${getInterviewTargetDisplay()}`;
  }
  if (els.ivTurnBadge) {
    const userTurns = ivHistory.filter((h) => h.role === "user").length;
    els.ivTurnBadge.textContent = `回答 ${userTurns} 回`;
  }
}

function renderInterviewMessagesFromState() {
  if (!els.ivMessages) return;
  const targetLabel = escapeHtml(getInterviewTargetDisplay());
  const hasStarted = ivUiItems.length > 0;
  els.ivMessages.innerHTML = `
    <div class="chat-bubble chat-bubble-ai welcome-msg">
      <p><strong>🧬 人格コピーAI インタビュアー（対象：${targetLabel}）</strong><br>
      AIの質問に<strong>普段の話し方そのまま（タメ口・口癖そのまま）</strong>で15問ほど答えるだけで、本人そっくりの人格設定（persona.txt）を自動作成してそのまま保存できます。</p>
      <div class="iv-start-wrap${hasStarted ? " is-hidden" : ""}">
        <button id="iv-start-btn" class="btn-hero-wizard" type="button">▶ インタビューを開始する</button>
      </div>
    </div>
  `;
  const startBtn = els.ivMessages.querySelector("#iv-start-btn");
  if (startBtn) {
    els.ivStartBtn = startBtn;
    startBtn.addEventListener("click", () => requestInterviewTurn({ action: "start" }));
  }
  for (const item of ivUiItems) {
    appendInterviewBubble(item.role, item.text, { record: false });
  }
  els.ivMessages.scrollTop = els.ivMessages.scrollHeight;
}

function saveCurrentInterviewSession() {
  if (!ivActivePersonaId) return;
  ivSessionsByPersona[ivActivePersonaId] = {
    history: ivHistory.slice(),
    uiItems: ivUiItems.slice(),
    phase: ivPhase,
    chatSamples: els.ivChatSamples ? els.ivChatSamples.value : "",
    resultText: els.ivResultTextarea ? els.ivResultTextarea.value : "",
    resultVisible: Boolean(els.ivResultBox && !els.ivResultBox.classList.contains("is-hidden")),
  };
  persistInterviewSessions();
}

function syncInterviewPersonaContext(nextPersonaId) {
  const nextId = nextPersonaId || "taku";
  if (nextId === ivActivePersonaId) {
    updateInterviewTargetBadge();
    return;
  }
  if (ivActivePersonaId) {
    saveCurrentInterviewSession();
  }
  ivActivePersonaId = nextId;
  ivSessionSeq += 1;
  setInterviewBusy(false);

  const saved = ivSessionsByPersona[nextId];
  if (saved) {
    ivHistory = (saved.history || []).slice();
    ivUiItems = (saved.uiItems || []).slice();
    ivPhase = saved.phase || "interview";
    if (els.ivChatSamples) els.ivChatSamples.value = saved.chatSamples || "";
    if (els.ivResultTextarea) els.ivResultTextarea.value = saved.resultText || "";
    if (els.ivResultChars) els.ivResultChars.textContent = `${(saved.resultText || "").length} 文字`;
    if (els.ivResultBox) els.ivResultBox.classList.toggle("is-hidden", !saved.resultVisible);
  } else {
    ivHistory = [];
    ivUiItems = [];
    ivPhase = "interview";
    if (els.ivChatSamples) els.ivChatSamples.value = "";
    if (els.ivResultTextarea) els.ivResultTextarea.value = "";
    if (els.ivResultChars) els.ivResultChars.textContent = "0 文字";
    if (els.ivResultBox) els.ivResultBox.classList.add("is-hidden");
  }
  if (els.ivSaveStatus) els.ivSaveStatus.textContent = "";
  if (els.ivInput) els.ivInput.value = "";
  setInterviewPhase(ivPhase, { triggerGreeting: false });
  renderInterviewMessagesFromState();
  updateInterviewTargetBadge();
}

function setInterviewPhase(nextPhase, { triggerGreeting = false } = {}) {
  ivPhase = nextPhase === "roleplay" ? "roleplay" : "interview";
  if (els.ivPhaseInterviewBtn) els.ivPhaseInterviewBtn.classList.toggle("is-active", ivPhase === "interview");
  if (els.ivPhaseRoleplayBtn) els.ivPhaseRoleplayBtn.classList.toggle("is-active", ivPhase === "roleplay");
  if (els.ivInput) {
    els.ivInput.placeholder =
      ivPhase === "roleplay"
        ? "本人になりきったAIとテスト会話＆ダメ出し（例：もっと雑に返して）..."
        : "普段の話し方そのまま回答を入力、または🎤で話す... (Enterで送信)";
  }
  if (triggerGreeting && !ivBusy) {
    appendInterviewBubble("system", ivPhase === "roleplay"
      ? "🎭 なりきりテストに切り替えました！普段通りに話しかけて違和感があればダメ出ししてください。"
      : "🎤 インタビューモードに戻りました。続けて質問に答えてください。");
    if (ivPhase === "roleplay") {
      requestInterviewTurn({ action: "start" });
    }
  }
}

function appendInterviewBubble(role, text, { record = true } = {}) {
  if (!els.ivMessages) return null;
  const startWrap = els.ivMessages.querySelector(".iv-start-wrap");
  if (startWrap) startWrap.classList.add("is-hidden");
  if (record) {
    ivUiItems.push({ role, text });
  }
  const div = document.createElement("div");
  if (role === "user") {
    div.className = "chat-bubble chat-bubble-user";
  } else if (role === "system") {
    div.className = "chat-bubble chat-bubble-ending";
  } else {
    div.className = "chat-bubble chat-bubble-ai";
  }
  const p = document.createElement("p");
  p.style.whiteSpace = "pre-wrap";
  p.textContent = text;
  div.appendChild(p);
  els.ivMessages.appendChild(div);
  els.ivMessages.scrollTop = els.ivMessages.scrollHeight;
  return div;
}

function setInterviewBusy(busy) {
  ivBusy = busy;
  if (els.ivSendBtn) {
    els.ivSendBtn.disabled = busy;
    els.ivSendBtn.classList.toggle("is-loading", busy);
  }
  if (els.ivStartBtn) els.ivStartBtn.disabled = busy;
}

async function safeJsonResponse(res) {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const rawText = await res.text();
  if (ct.includes("application/json")) {
    try {
      return JSON.parse(rawText);
    } catch (_) { }
  }
  try {
    return JSON.parse(rawText);
  } catch (_) {
    if (res.status === 404) {
      throw new Error("サーバー側が更新されていません（HTTP 404）。app.py を一度停止して再起動してください。");
    }
    throw new Error(`サーバーから予期しない応答が返りました（HTTP ${res.status}）。app.py の再起動またはログを確認してください。`);
  }
}

async function requestInterviewTurn({ message = "", action = "" } = {}) {
  if (ivBusy) return;
  const trimmed = String(message || "").trim();
  if (!action && !trimmed) return;

  const mySeq = ivSessionSeq;
  const myPersonaId = currentPersonaId;

  if (trimmed) {
    appendInterviewBubble("user", trimmed);
    if (els.ivInput) els.ivInput.value = "";
  }

  setInterviewBusy(true);
  const thinkingBubble = appendInterviewBubble(
    "model",
    ivPhase === "roleplay" ? "🎭 なりきり中..." : "⏳ 次の質問を考えています...",
    { record: false }
  );

  const llmProvider = els.llmProviderSelect ? els.llmProviderSelect.value : "gemini";
  const llmModel = els.localModelSelect ? els.localModelSelect.value : "";
  const chatSamples = els.ivChatSamples ? els.ivChatSamples.value.trim() : "";

  try {
    const res = await fetch("/api/persona/interview/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        history: ivHistory,
        message: trimmed,
        action,
        phase: ivPhase,
        llm_provider: llmProvider,
        llm_model: llmModel,
        target_name: getInterviewTargetDisplay(),
        chat_samples: chatSamples,
      }),
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "インタビュー応答の取得に失敗しました");
    if (mySeq !== ivSessionSeq || myPersonaId !== currentPersonaId) return;

    if (trimmed) {
      ivHistory.push({ role: "user", text: trimmed });
    }
    ivHistory.push({ role: "model", text: data.reply });
    ivUiItems.push({ role: "model", text: data.reply });

    if (thinkingBubble) {
      const p = thinkingBubble.querySelector("p");
      if (p) p.textContent = data.reply;
    } else {
      appendInterviewBubble("model", data.reply, { record: false });
    }
    if (els.ivMessages) els.ivMessages.scrollTop = els.ivMessages.scrollHeight;
    saveCurrentInterviewSession();
    updateInterviewTargetBadge();
  } catch (err) {
    if (mySeq === ivSessionSeq) {
      if (thinkingBubble) thinkingBubble.remove();
      showToast(err.message || "インタビュー中にエラーが発生しました");
    }
  } finally {
    if (mySeq === ivSessionSeq) {
      setInterviewBusy(false);
      if (els.ivInput) els.ivInput.focus();
    }
  }
}

async function compileInterviewPersona() {
  const chatSamples = els.ivChatSamples ? els.ivChatSamples.value.trim() : "";
  if (ivHistory.length === 0 && !chatSamples) {
    showToast("先にインタビューでいくつか会話するか、参考チャット発言を貼り付けてください");
    return;
  }
  if (!els.ivCompileBtn) return;
  els.ivCompileBtn.disabled = true;
  const origLabel = els.ivCompileBtn.textContent;
  els.ivCompileBtn.textContent = "⏳ 人格設定を生成中...";

  const llmProvider = els.llmProviderSelect ? els.llmProviderSelect.value : "gemini";
  const llmModel = els.localModelSelect ? els.localModelSelect.value : "";

  try {
    const res = await fetch("/api/persona/interview/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        history: ivHistory,
        chat_samples: chatSamples,
        target_name: getInterviewTargetDisplay(),
        person_id: currentPersonaId,
        llm_provider: llmProvider,
        llm_model: llmModel,
        auto_save: false,
      }),
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "人格設定の生成に失敗しました");

    if (els.ivResultTextarea) els.ivResultTextarea.value = data.persona_text || "";
    if (els.ivResultChars) els.ivResultChars.textContent = `${(data.persona_text || "").length} 文字`;
    if (els.ivSaveStatus) els.ivSaveStatus.textContent = "";
    if (els.ivResultBox) {
      els.ivResultBox.classList.remove("is-hidden");
      els.ivResultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    saveCurrentInterviewSession();
    showToast("✨ 人格設定を生成しました！内容を確認して保存してください");
  } catch (err) {
    showToast(err.message || "生成に失敗しました");
  } finally {
    els.ivCompileBtn.disabled = false;
    els.ivCompileBtn.textContent = origLabel;
  }
}

async function saveCompiledInterviewPersona() {
  const content = els.ivResultTextarea ? els.ivResultTextarea.value.trim() : "";
  if (!content) {
    showToast("保存する人格設定が空です");
    return;
  }
  if (els.ivSaveBtn) els.ivSaveBtn.disabled = true;
  if (els.ivSaveStatus) els.ivSaveStatus.textContent = "保存中...";
  try {
    const res = await fetch(`/api/personas/${encodeURIComponent(currentPersonaId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    const data = await safeJsonResponse(res);
    if (!res.ok) throw new Error(data.error || "保存に失敗しました");
    if (els.personaTextarea) els.personaTextarea.value = content;
    if (els.ivSaveStatus) els.ivSaveStatus.textContent = `✓ 「${getInterviewTargetDisplay()}」へ保存・反映しました！`;
    showToast(`💾 「${getInterviewTargetDisplay()}」の人格設定を更新しました！AI対話タブですぐ試せます`);
  } catch (err) {
    if (els.ivSaveStatus) els.ivSaveStatus.textContent = `❌ ${err.message}`;
    showToast(err.message);
  } finally {
    if (els.ivSaveBtn) els.ivSaveBtn.disabled = false;
  }
}

function resetInterviewSession() {
  ivSessionSeq += 1;
  setInterviewBusy(false);
  ivHistory = [];
  ivUiItems = [];
  ivPhase = "interview";
  deleteSavedInterviewSession(currentPersonaId);
  setInterviewPhase("interview", { triggerGreeting: false });
  if (els.ivResultBox) els.ivResultBox.classList.add("is-hidden");
  if (els.ivResultTextarea) els.ivResultTextarea.value = "";
  if (els.ivResultChars) els.ivResultChars.textContent = "0 文字";
  if (els.ivSaveStatus) els.ivSaveStatus.textContent = "";
  if (els.ivChatSamples) els.ivChatSamples.value = "";
  renderInterviewMessagesFromState();
  updateInterviewTargetBadge();
  showToast(`🔄 「${getInterviewTargetDisplay()}」のインタビューをリセットしました`);
}

async function toggleInterviewMic() {
  if (ivRecording) {
    if (ivMediaRecorder && ivMediaRecorder.state === "recording") {
      ivMediaRecorder.stop();
    }
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("このブラウザはマイク入力に対応していません");
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    ivAudioChunks = [];
    ivMediaRecorder = new MediaRecorder(stream);
    ivRecording = true;
    if (els.ivMicBtn) {
      els.ivMicBtn.classList.add("is-recording");
      els.ivMicBtn.textContent = "⏹️";
    }
    ivMediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) ivAudioChunks.push(ev.data);
    };
    ivMediaRecorder.onstop = async () => {
      ivRecording = false;
      stream.getTracks().forEach((t) => t.stop());
      if (els.ivMicBtn) {
        els.ivMicBtn.classList.remove("is-recording");
        els.ivMicBtn.classList.add("is-transcribing");
        els.ivMicBtn.textContent = "⏳";
      }
      try {
        const blob = new Blob(ivAudioChunks, { type: "audio/webm" });
        const fd = new FormData();
        fd.append("audio", blob, "interview.webm");
        const res = await fetch("/api/stt", { method: "POST", body: fd });
        const data = await res.json();
        const txt = (data.text || "").trim();
        if (res.ok && txt && els.ivInput) {
          els.ivInput.value = els.ivInput.value ? `${els.ivInput.value} ${txt}` : txt;
          els.ivInput.focus();
        }
      } catch (e) {
        showToast("音声の文字起こしに失敗しました");
      } finally {
        if (els.ivMicBtn) {
          els.ivMicBtn.classList.remove("is-transcribing");
          els.ivMicBtn.textContent = "🎤";
        }
      }
    };
    ivMediaRecorder.start();
  } catch (err) {
    ivRecording = false;
    showToast("マイクへのアクセスが許可されていません");
  }
}

if (els.ivStartBtn) {
  els.ivStartBtn.addEventListener("click", () => requestInterviewTurn({ action: "start" }));
}
if (els.ivSendBtn) {
  els.ivSendBtn.addEventListener("click", () => {
    if (els.ivInput) requestInterviewTurn({ message: els.ivInput.value });
  });
}
if (els.ivInput) {
  els.ivInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!ivBusy) requestInterviewTurn({ message: els.ivInput.value });
    }
  });
}
if (els.ivMicBtn) {
  els.ivMicBtn.addEventListener("click", toggleInterviewMic);
}
if (els.ivPhaseInterviewBtn) {
  els.ivPhaseInterviewBtn.addEventListener("click", () => {
    if (ivPhase !== "interview") setInterviewPhase("interview", { triggerGreeting: true });
  });
}
if (els.ivPhaseRoleplayBtn) {
  els.ivPhaseRoleplayBtn.addEventListener("click", () => {
    if (ivPhase !== "roleplay") setInterviewPhase("roleplay", { triggerGreeting: true });
  });
}
if (els.ivResetBtn) {
  els.ivResetBtn.addEventListener("click", resetInterviewSession);
}
if (els.ivCompileBtn) {
  els.ivCompileBtn.addEventListener("click", compileInterviewPersona);
}
if (els.ivSaveBtn) {
  els.ivSaveBtn.addEventListener("click", saveCompiledInterviewPersona);
}
if (els.ivCopyBtn) {
  els.ivCopyBtn.addEventListener("click", () => {
    const txt = els.ivResultTextarea ? els.ivResultTextarea.value : "";
    if (!txt) return;
    navigator.clipboard.writeText(txt).then(() => showToast("📋 人格設定をクリップボードにコピーしました！"));
  });
}
if (els.ivResultTextarea) {
  els.ivResultTextarea.addEventListener("input", () => {
    if (els.ivResultChars) els.ivResultChars.textContent = `${els.ivResultTextarea.value.length} 文字`;
    saveCurrentInterviewSession();
  });
}
if (els.ivChatSamples) {
  els.ivChatSamples.addEventListener("input", () => {
    saveCurrentInterviewSession();
  });
}
if (els.openInterviewFromPersonaBtn) {
  els.openInterviewFromPersonaBtn.addEventListener("click", () => {
    if (els.dialog) els.dialog.close();
    if (els.tabInterview && els.panelInterview) {
      switchTab(els.tabInterview, els.panelInterview);
      updateInterviewTargetBadge();
    }
  });
}

/* ---------- 初期化 ---------- */

updateSpeed();
updateCharCount();
setRangeFill(els.seek);
resizeCanvas();
requestAnimationFrame(draw);
loadConfig();
loadLlmStatus();
loadAvatarSources().then(() => loadVoices());
loadPersonas();
updateNoiseGateUi();
updatePttUi();
updateExhibitionBarUI();
fetchSurveyStats();
els.chatInput.focus();
