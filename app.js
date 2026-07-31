"use strict";

const SETTINGS_KEY = "voiceQa.settings.v1";
const DB_NAME = "voice-qa-notebook";
const DB_VERSION = 1;
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const DEFAULT_CLIENT_ID = "739402601617-2hafdeqqs17ikhod7v7lhfe03a3vhqcf.apps.googleusercontent.com";

const state = {
  config: null,
  questions: [],
  currentIndex: 0,
  accessToken: "",
  tokenClient: null,
  tokenClientId: "",
  authAction: "load",
  recognition: null,
  listening: false,
  recognitionBase: "",
  commandHandled: false,
  wakeLock: null,
  saveTimer: null,
  syncTimer: null,
  syncing: false
};

const el = {};
let dbPromise;
let toastTimer;

document.addEventListener("DOMContentLoaded", init);

async function init() {
  [
    "setupCard", "qaCard", "emptyCard", "settingsBtn", "openSettingsBtn",
    "clientIdInput", "sheetIdInput", "sheetNameInput", "startRowInput", "autoSpeakInput",
    "saveSettingsBtn", "connectBtn", "progressText", "syncBadge", "progressBar",
    "rowText", "questionText", "speakQuestionBtn", "answerInput", "statusText",
    "micBtn", "micLabel", "prevBtn", "nextBtn", "syncBtn", "backupBtn", "toast"
  ].forEach(id => { el[id] = document.getElementById(id); });

  bindEvents();
  initSpeechRecognition();
  state.config = readSettings();
  fillSettingsForm(state.config);

  if (isConfigComplete(state.config)) {
    const restored = await loadCachedQuestions();
    if (!restored) showSetup();
  } else {
    showSetup();
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

function bindEvents() {
  el.saveSettingsBtn.addEventListener("click", saveSettingsFromForm);
  el.connectBtn.addEventListener("click", async () => {
    if (!saveSettingsFromForm()) return;
    await requestGoogleAccess("load");
  });
  el.settingsBtn.addEventListener("click", showSetup);
  el.openSettingsBtn.addEventListener("click", showSetup);
  el.speakQuestionBtn.addEventListener("click", speakCurrentQuestion);
  el.micBtn.addEventListener("click", toggleSpeech);
  el.prevBtn.addEventListener("click", () => navigate(-1));
  el.nextBtn.addEventListener("click", () => navigate(1));
  el.syncBtn.addEventListener("click", async () => {
    await persistCurrent();
    if (!state.accessToken) await requestGoogleAccess("sync");
    else await syncDirtyAnswers();
  });
  el.backupBtn.addEventListener("click", exportCsvBackup);
  el.answerInput.addEventListener("input", () => {
    setSyncBadge("local", "휴대폰 저장 중");
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => persistCurrent(), 350);
  });
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "hidden") await persistCurrent();
    if (document.visibilityState === "visible" && state.listening) await requestWakeLock();
  });
  window.addEventListener("pagehide", () => { persistCurrent(); });
}

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  } catch (_) {
    return {};
  }
}

function fillSettingsForm(config = {}) {
  el.clientIdInput.value = config.clientId || DEFAULT_CLIENT_ID;
  el.sheetIdInput.value = config.sheetId || "";
  el.sheetNameInput.value = config.sheetName || "시트1";
  el.startRowInput.value = config.startRow || 1;
  el.autoSpeakInput.checked = Boolean(config.autoSpeak);
}

function saveSettingsFromForm() {
  const sheetId = extractSheetId(el.sheetIdInput.value.trim());
  const next = {
    clientId: el.clientIdInput.value.trim(),
    sheetId,
    sheetName: el.sheetNameInput.value.trim() || "시트1",
    startRow: Math.max(1, Number(el.startRowInput.value) || 1),
    autoSpeak: el.autoSpeakInput.checked
  };

  if (!isConfigComplete(next)) {
    showToast("OAuth 클라이언트 ID와 스프레드시트 정보를 입력하세요.");
    return false;
  }

  const changed = configKey(next) !== configKey(state.config || {});
  state.config = next;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  if (changed) {
    state.questions = [];
    state.currentIndex = 0;
    state.accessToken = "";
  }
  showToast("설정을 이 휴대폰에 저장했습니다.");
  return true;
}

function extractSheetId(value) {
  const match = value.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : value;
}

function isConfigComplete(config) {
  return Boolean(config && config.clientId && config.sheetId && config.sheetName && config.startRow);
}

function configKey(config) {
  return `${config.sheetId || ""}::${config.sheetName || ""}::${config.startRow || 1}`;
}

function showSetup() {
  stopSpeech();
  fillSettingsForm(state.config || {});
  el.setupCard.classList.remove("hidden");
  el.qaCard.classList.add("hidden");
  el.emptyCard.classList.add("hidden");
}

function showQa() {
  el.setupCard.classList.add("hidden");
  el.emptyCard.classList.add("hidden");
  el.qaCard.classList.remove("hidden");
  renderQuestion();
}

function showEmpty() {
  el.setupCard.classList.add("hidden");
  el.qaCard.classList.add("hidden");
  el.emptyCard.classList.remove("hidden");
}

async function waitForGoogleIdentity(timeoutMs = 8000) {
  const started = Date.now();
  while (!(window.google && google.accounts && google.accounts.oauth2)) {
    if (Date.now() - started > timeoutMs) throw new Error("Google 인증 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인하세요.");
    await delay(120);
  }
}

async function requestGoogleAccess(action) {
  try {
    await waitForGoogleIdentity();
    state.authAction = action;

    if (!state.tokenClient || state.tokenClientId !== state.config.clientId) {
      state.tokenClientId = state.config.clientId;
      state.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: state.config.clientId,
        scope: SHEETS_SCOPE,
        callback: handleTokenResponse,
        error_callback: error => {
          setStatus(`Google 연결 실패: ${error.type || "팝업이 닫혔습니다."}`);
          showToast("Google 연결을 완료하지 못했습니다.");
        }
      });
    }

    state.tokenClient.requestAccessToken({ prompt: state.accessToken ? "" : "consent" });
  } catch (error) {
    setStatus(error.message);
    showToast(error.message);
  }
}

async function handleTokenResponse(response) {
  if (!response || response.error || !response.access_token) {
    showToast(`Google 인증 오류: ${(response && response.error) || "알 수 없는 오류"}`);
    return;
  }

  state.accessToken = response.access_token;
  setStatus("Google에 연결되었습니다.");

  if (state.authAction === "load") await loadQuestionsFromSheets();
  else await syncDirtyAnswers();
}

function a1Range(startRow) {
  const safeName = state.config.sheetName.replace(/'/g, "''");
  return `'${safeName}'!A${startRow}:B`;
}

async function sheetsFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${state.accessToken}`);
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    state.accessToken = "";
    throw new Error("Google 연결 시간이 끝났습니다. 휴대폰 저장은 유지되며, 동기화 버튼으로 다시 연결할 수 있습니다.");
  }

  if (!response.ok) {
    let detail = "";
    try { detail = (await response.json()).error?.message || ""; } catch (_) {}
    throw new Error(detail || `Google Sheets 요청 실패 (${response.status})`);
  }
  return response.json();
}

async function loadQuestionsFromSheets() {
  try {
    setStatus("Google Sheets에서 질문을 불러오는 중…");
    const range = encodeURIComponent(a1Range(state.config.startRow));
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(state.config.sheetId)}/values/${range}?majorDimension=ROWS`;
    const data = await sheetsFetch(url);
    const rows = data.values || [];
    const prefix = answerPrefix();
    const localAnswers = await getAnswersByPrefix(prefix);
    const localMap = new Map(localAnswers.map(item => [item.rowNum, item]));

    state.questions = rows.map((row, index) => {
      const rowNum = state.config.startRow + index;
      const local = localMap.get(rowNum);
      const remoteAnswer = String(row[1] || "");
      return {
        rowNum,
        question: String(row[0] || "").trim(),
        answer: local ? local.answer : remoteAnswer,
        dirty: Boolean(local && local.dirty)
      };
    }).filter(item => item.question);

    if (!state.questions.length) {
      showEmpty();
      setStatus("A열에서 질문을 찾지 못했습니다.");
      return;
    }

    for (const q of state.questions) {
      await putAnswerRecord(q.rowNum, q.answer, q.dirty);
    }
    await putMeta(cacheQuestionsKey(), state.questions.map(({ rowNum, question }) => ({ rowNum, question })));

    const savedIndex = Number(await getMeta(currentIndexKey())) || 0;
    state.currentIndex = Math.min(Math.max(savedIndex, 0), state.questions.length - 1);
    showQa();
    setStatus("질문을 불러왔습니다.");
    await syncDirtyAnswers();
  } catch (error) {
    setStatus(error.message);
    showToast(error.message);
    const restored = await loadCachedQuestions();
    if (!restored) showSetup();
  }
}

async function loadCachedQuestions() {
  if (!isConfigComplete(state.config)) return false;
  const cached = await getMeta(cacheQuestionsKey());
  if (!Array.isArray(cached) || !cached.length) return false;

  const localAnswers = await getAnswersByPrefix(answerPrefix());
  const localMap = new Map(localAnswers.map(item => [item.rowNum, item]));
  state.questions = cached.map(item => {
    const local = localMap.get(item.rowNum);
    return {
      ...item,
      answer: local ? local.answer : "",
      dirty: Boolean(local && local.dirty)
    };
  });
  const savedIndex = Number(await getMeta(currentIndexKey())) || 0;
  state.currentIndex = Math.min(Math.max(savedIndex, 0), state.questions.length - 1);
  showQa();
  setStatus(navigator.onLine ? "휴대폰 저장본을 열었습니다. 필요하면 시트를 동기화하세요." : "오프라인 저장본을 열었습니다.");
  updateSyncBadgeFromState();
  return true;
}

function renderQuestion() {
  if (!state.questions.length) return;
  const q = state.questions[state.currentIndex];
  el.progressText.textContent = `${state.currentIndex + 1} / ${state.questions.length}`;
  el.progressBar.style.width = `${((state.currentIndex + 1) / state.questions.length) * 100}%`;
  el.rowText.textContent = `시트 ${q.rowNum}행`;
  el.questionText.textContent = q.question;
  el.answerInput.value = q.answer || "";
  el.prevBtn.disabled = state.currentIndex === 0;
  el.nextBtn.textContent = state.currentIndex === state.questions.length - 1 ? "마지막 답변 저장 ✓" : "저장하고 다음 →";
  putMeta(currentIndexKey(), state.currentIndex);
  updateSyncBadgeFromState();
}

async function navigate(direction) {
  await persistCurrent();
  stopSpeech();
  const nextIndex = state.currentIndex + direction;

  if (nextIndex < 0) return;
  if (nextIndex >= state.questions.length) {
    showToast("마지막 질문까지 저장했습니다.");
    setStatus("모든 질문을 확인했습니다. CSV 백업도 받아두세요.");
    return;
  }

  state.currentIndex = nextIndex;
  renderQuestion();
  if (state.config.autoSpeak) speakCurrentQuestion();
}

async function persistCurrent() {
  clearTimeout(state.saveTimer);
  if (!state.questions.length) return;
  const q = state.questions[state.currentIndex];
  const answer = el.answerInput.value.trim();
  if (q.answer === answer && q.dirty) {
    setSyncBadge("local", "동기화 대기");
    return;
  }
  if (q.answer === answer && !q.dirty) return;

  q.answer = answer;
  q.dirty = true;
  await putAnswerRecord(q.rowNum, answer, true);
  setSyncBadge("local", "휴대폰 저장됨");
  setStatus("휴대폰에 자동 저장했습니다.");
  scheduleSync();
}

function scheduleSync() {
  if (!state.accessToken) return;
  clearTimeout(state.syncTimer);
  state.syncTimer = setTimeout(() => syncDirtyAnswers(), 900);
}

async function syncDirtyAnswers() {
  if (state.syncing || !state.accessToken || !state.questions.length) {
    updateSyncBadgeFromState();
    return;
  }

  const dirty = state.questions.filter(q => q.dirty);
  if (!dirty.length) {
    setSyncBadge("synced", "시트 동기화됨");
    return;
  }

  state.syncing = true;
  setSyncBadge("syncing", `${dirty.length}개 동기화 중`);
  try {
    const safeName = state.config.sheetName.replace(/'/g, "''");
    const snapshots = dirty.map(q => ({ rowNum: q.rowNum, answer: q.answer }));
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(state.config.sheetId)}/values:batchUpdate`;
    await sheetsFetch(url, {
      method: "POST",
      body: JSON.stringify({
        valueInputOption: "RAW",
        data: snapshots.map(item => ({
          range: `'${safeName}'!B${item.rowNum}`,
          majorDimension: "ROWS",
          values: [[item.answer]]
        }))
      })
    });

    for (const snapshot of snapshots) {
      const q = state.questions.find(item => item.rowNum === snapshot.rowNum);
      if (q && q.answer === snapshot.answer) {
        q.dirty = false;
        await putAnswerRecord(q.rowNum, q.answer, false);
      }
    }
    setSyncBadge("synced", "시트 동기화됨");
    setStatus(`${snapshots.length}개 답변을 Google Sheets에 저장했습니다.`);
  } catch (error) {
    setSyncBadge("local", "휴대폰 저장됨");
    setStatus(error.message);
    showToast(error.message);
  } finally {
    state.syncing = false;
  }
}

function updateSyncBadgeFromState() {
  if (!state.questions.length) return;
  const dirtyCount = state.questions.filter(q => q.dirty).length;
  if (dirtyCount) setSyncBadge("local", `${dirtyCount}개 동기화 대기`);
  else setSyncBadge("synced", "시트 동기화됨");
}

function setSyncBadge(kind, text) {
  el.syncBadge.className = `badge ${kind}`;
  el.syncBadge.textContent = text;
}

function initSpeechRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    el.micBtn.disabled = true;
    el.micLabel.textContent = "이 브라우저는 음성 입력 미지원";
    return;
  }

  const recognition = new Recognition();
  recognition.lang = "ko-KR";
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = event => {
    const finalParts = [];
    const interimParts = [];
    let voiceCommand = "";

    for (let i = 0; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript.trim();
      if (!transcript) continue;
      if (event.results[i].isFinal) {
        const command = detectVoiceCommand(transcript);
        if (command) voiceCommand = command;
        else finalParts.push(transcript);
      } else {
        interimParts.push(transcript);
      }
    }

    el.answerInput.value = joinText(state.recognitionBase, [...finalParts, ...interimParts].join(" "));

    if (voiceCommand && !state.commandHandled) {
      state.commandHandled = true;
      persistCurrent().then(() => {
        if (voiceCommand === "next") navigate(1);
        if (voiceCommand === "prev") navigate(-1);
        if (voiceCommand === "stop") stopSpeech();
      });
      return;
    }

    if (event.results[event.results.length - 1].isFinal) persistCurrent();
  };

  recognition.onerror = event => {
    const messages = {
      "not-allowed": "마이크 권한이 거부되었습니다. 주소창의 사이트 권한에서 마이크를 허용하세요.",
      "service-not-allowed": "Chrome의 음성 인식 서비스 사용이 차단되었습니다.",
      "audio-capture": "휴대폰 마이크를 사용할 수 없습니다. 다른 녹음 앱을 닫아보세요.",
      "network": "음성 인식 네트워크 오류입니다. 답변은 휴대폰에 저장되어 있습니다.",
      "no-speech": "말소리가 없어 다시 듣습니다."
    };
    setStatus(messages[event.error] || `음성 인식 오류: ${event.error}`);
    if (["not-allowed", "service-not-allowed", "audio-capture", "network"].includes(event.error)) stopSpeech();
  };

  recognition.onend = () => {
    if (!state.listening) return;
    state.recognitionBase = el.answerInput.value.trim();
    state.commandHandled = false;
    setTimeout(startRecognitionCycle, 450);
  };

  state.recognition = recognition;
}

function toggleSpeech() {
  if (!state.recognition) {
    showToast("안드로이드 Chrome에서 열어주세요.");
    return;
  }
  if (state.listening) stopSpeech();
  else startSpeech();
}

async function startSpeech() {
  state.listening = true;
  state.recognitionBase = el.answerInput.value.trim();
  state.commandHandled = false;
  el.micBtn.classList.add("listening");
  el.micBtn.setAttribute("aria-pressed", "true");
  el.micLabel.textContent = "듣는 중 · 눌러서 중지";
  setStatus("말씀하세요. 인식이 잠시 끊겨도 자동으로 다시 듣습니다.");
  await requestWakeLock();
  startRecognitionCycle();
}

function startRecognitionCycle() {
  if (!state.listening || !state.recognition) return;
  try {
    state.recognition.start();
  } catch (_) {
    setTimeout(() => {
      if (state.listening) startRecognitionCycle();
    }, 700);
  }
}

function stopSpeech() {
  const wasListening = state.listening;
  state.listening = false;
  if (state.recognition && wasListening) {
    try { state.recognition.stop(); } catch (_) {}
  }
  el.micBtn.classList.remove("listening");
  el.micBtn.setAttribute("aria-pressed", "false");
  el.micLabel.textContent = "음성 입력 시작";
  releaseWakeLock();
  if (wasListening) {
    persistCurrent();
    setStatus("음성 입력을 중지하고 휴대폰에 저장했습니다.");
  }
}

function detectVoiceCommand(text) {
  const normalized = text.replace(/[\s.,!?~。]/g, "").toLowerCase();
  if (["다음", "다음질문", "다음으로"].includes(normalized)) return "next";
  if (["이전", "이전질문", "이전으로"].includes(normalized)) return "prev";
  if (["중지", "입력중지", "음성입력중지", "그만"].includes(normalized)) return "stop";
  return "";
}

function joinText(left, right) {
  return [left.trim(), right.trim()].filter(Boolean).join(" ");
}

function speakCurrentQuestion() {
  if (!state.questions.length || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(state.questions[state.currentIndex].question);
  utterance.lang = "ko-KR";
  utterance.rate = 1;
  speechSynthesis.speak(utterance);
}

async function requestWakeLock() {
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
  try {
    if (!state.wakeLock) state.wakeLock = await navigator.wakeLock.request("screen");
  } catch (_) {}
}

async function releaseWakeLock() {
  if (!state.wakeLock) return;
  try { await state.wakeLock.release(); } catch (_) {}
  state.wakeLock = null;
}

async function exportCsvBackup() {
  await persistCurrent();
  if (!state.questions.length) {
    showToast("백업할 질문이 없습니다.");
    return;
  }
  const lines = [["행 번호", "질문", "답변", "동기화 상태"]];
  state.questions.forEach(q => lines.push([q.rowNum, q.question, q.answer || "", q.dirty ? "휴대폰에만 저장" : "시트 동기화됨"]));
  const csv = "\ufeff" + lines.map(row => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `voice-qa-backup-${stamp}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("CSV 백업을 다운로드했습니다.");
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function setStatus(text) {
  el.statusText.textContent = text;
}

function showToast(text) {
  clearTimeout(toastTimer);
  el.toast.textContent = text;
  el.toast.classList.add("show");
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), 3200);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function answerPrefix() {
  return `${configKey(state.config)}::answer::`;
}

function answerId(rowNum) {
  return `${answerPrefix()}${rowNum}`;
}

function cacheQuestionsKey() {
  return `${configKey(state.config)}::questions`;
}

function currentIndexKey() {
  return `${configKey(state.config)}::currentIndex`;
}

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("answers")) db.createObjectStore("answers", { keyPath: "id" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

async function storeRequest(storeName, mode, operation) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = operation(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putAnswerRecord(rowNum, answer, dirty) {
  return storeRequest("answers", "readwrite", store => store.put({
    id: answerId(rowNum),
    prefix: answerPrefix(),
    rowNum,
    answer,
    dirty,
    updatedAt: new Date().toISOString()
  }));
}

async function getAnswersByPrefix(prefix) {
  const all = await storeRequest("answers", "readonly", store => store.getAll());
  return all.filter(item => item.prefix === prefix);
}

async function putMeta(key, value) {
  return storeRequest("meta", "readwrite", store => store.put({ key, value }));
}

async function getMeta(key) {
  const record = await storeRequest("meta", "readonly", store => store.get(key));
  return record ? record.value : undefined;
}
