/* Tadabbur Quran: blind-guide mode with a female Dari voice.
 *
 * A large, clearly labelled Dari button opens a spoken guide so a blind
 * listener can use the whole app by ear:
 *  - Spoken Dari welcome, then the five guide commands read one by one,
 *    numbered in Dari words with pauses, then the microphone opens by
 *    itself: the listener answers with a number or the command itself and
 *    never has to find one of five on-screen buttons by touch.
 *  - Dari voice commands: play a named surah, choose one of the three
 *    reciters by name, pause / resume, next ayah, previous ayah, hear the
 *    Dari translation, list surah names, repeat the help, stop speaking,
 *    close the guide.
 *  - aria-live announcements in Dari and Dari aria-labels, so VoiceOver /
 *    TalkBack also speak Dari names for the controls.
 *
 * All speech goes through the shared voice layer
 * (window.TadabburTranslationVoice from quran-translation-voice.js): the
 * cloud female Dari voice when available, the device voice otherwise.
 * The Arabic text itself is always recited by the real qari in the player;
 * this guide only speaks Dari guidance and translation.
 *
 * Loaded dynamically by quran-assistant.js, so index.html needs no change.
 */
(() => {
  "use strict";
  if (window.TadabburDariGuide) return;

  const TEXT = {
    button: "۞ سویچ صوتی تدبر القرآن 🎙",
    buttonLabel: "سویچ صوتی تدبر القرآن را باز کنید",
    panelLabel: "راهنمای صوتی دری",
    listen: "🎙 فرمان صوتی بدهید",
    listenLabel: "فرمان صوتی به زبان دری بدهید",
    help: "❓ راهنمایی را دوباره بشنوید",
    helpLabel: "راهنمایی کامل را دوباره بشنوید",
    surahs: "📖 نام سوره‌ها را بشنوید",
    surahsLabel: "نام سوره‌ها را بشنوید",
    stop: "⏹ صدا را توقف دهید",
    stopLabel: "صدای راهنما را توقف دهید",
    close: "بستن راهنما",
    welcome:
      "سلام و خوش آمدید به تدبر قرآن. من راهنمای صوتی دری شما هستم. " +
      "با من می‌توانید هر سوره را بشنوید، ترجمهٔ دری هر آیه را بعد از تلاوت قاری بشنوید، " +
      "و از راهنمای هوشمند قرآن پرسش کنید.",
    helpScript:
      "راهنمایی کامل. برای شنیدن یک سوره بگویید: سورهٔ بقره را پخش کن، یا نام هر سورهٔ دیگر را بگویید. " +
      "برای توقف موقت بگویید: توقف کن. برای ادامه بگویید: ادامه بده. " +
      "برای آیهٔ بعدی بگویید: آیهٔ بعدی. برای آیهٔ قبلی بگویید: آیهٔ قبلی. " +
      "برای شنیدن ترجمهٔ دری بگویید: ترجمه را بخوان. " +
      "برای تلاوت با ترجمهٔ دری هر آیه بگویید: سورهٔ بقره را با ترجمه پخش کن. " +
      "برای شنیدن نام سوره‌ها بگویید: نام سوره‌ها را بگو. " +
      "برای انتخاب قاری، نام او را بگویید: قاری العفاسی، قاری عبدالباسط، یا قاری الحصری. " +
      "برای پرسش از راهنمای هوشمند بگویید: راهنمای هوشمند. " +
      "برای خاموش کردن صدای من بگویید: صدا را توقف بده. " +
      "برای شنیدن دوبارهٔ این راهنمایی بگویید: راهنمایی کن.",
    listening: "گوش می‌کنم. فرمان خود را به دری بگویید.",
    notUnderstood:
      "ببخشید، فرمان را نفهمیدم. لطفاً دوباره بگویید، یا بگویید: راهنمایی کن.",
    unsupported:
      "فرمان صوتی در این مرورگر پشتیبانی نمی‌شود. می‌توانید از دکمه‌های راهنما و صفحه‌خوان تلفن استفاده کنید.",
    openInSafari:
      "فرمان صوتی در این مرورگر کار نمی‌کند. لطفاً آدرس اپ را کاپی کنید و اپ را مستقیم در سافاری یا کروم باز کنید، نه داخل یک اپ دیگر. پنج فرمان روی صفحه همچنان با لمس کار می‌کند.",
    micDenied:
      "اجازهٔ میکروفون داده نشد، پس فرمان صوتی کار نمی‌کند. اگر اپ داخل یک اپ دیگر باز است، آدرس را کاپی کنید و مستقیم در سافاری باز کنید. در سافاری، روی نشانهٔ آ آ در نوار آدرس بزنید، تنظیمات وب‌سایت را انتخاب کنید و میکروفون را روی اجازه بگذارید. بعد دوباره سویچ را لمس کنید تا میکروفون دوباره خواسته شود.",
    micNotFound:
      "میکروفونی در این دستگاه پیدا نشد، پس فرمان صوتی کار نمی‌کند. پنج فرمان روی صفحه همچنان با لمس کار می‌کند.",
    micBusy:
      "میکروفون اکنون در دسترس نیست؛ شاید برنامهٔ دیگری از آن استفاده می‌کند. آن برنامه را ببندید و دوباره سویچ را لمس کنید.",
    micInvalidState:
      "میکروفون باز نشد؛ این از اجازهٔ میکروفون نیست. لطفاً سویچ بزرگ را یک بار دیگر لمس کنید تا فرمان صوتی دوباره آغاز شود.",
    recording: "حالا فرمان را بگویید. گوش می‌کنم.",
    nowSpeak: "گوش می‌کنم. فرمان خود را به دری بگویید.",
    heardNothing: "صدایی شنیده نشد. دوباره سویچ را لمس کنید و بعد از «حالا بگویید» فرمان را بگویید.",
    transcribing: "فرمان شما را می‌شنوم…",
    /* Default voice play is one continuous complete-surah file
     * (no ayah boundaries for iOS to refuse); only promise the
     * per-ayah Dari translation when it was actually requested
     * with «با ترجمه پخش کن». */
    playing: (name, withTranslation) => "چشم، سورهٔ " +
      String(name || "").replace(/^سورهٔ?\s*/, "") + " را پخش می‌کنم." +
      (withTranslation ? " بعد از هر آیه، ترجمهٔ دری آن را می‌شنوید." : ""),
    paused: "تلاوت توقف داده شد. برای ادامه بگویید: ادامه بده.",
    resumed: "تلاوت ادامه پیدا کرد.",
    next: "آیهٔ بعدی.",
    previous: "آیهٔ قبلی.",
    stopped: "صدای راهنما توقف داده شد.",
    noSurahList: "فهرست سوره‌ها هنوز آماده نیست. لطفاً چند لحظه بعد دوباره کوشش کنید.",
    surahIntro: "نام سوره‌ها را می‌خوانم. هر وقت سورهٔ دلخواه خود را شنیدید، بگویید همان سوره را پخش کن.",
    menuIntro:
      "پنج فرمان دارید. شمارهٔ فرمان یا نام آن را بگویید. " +
      "برای صدا زدن من بگویید: سلام تدبر. " +
      "برای انتخاب قاری هم نام قاری را بگویید: العفاسی، عبدالباسط، یا الحصری.",
    reciterSelected: (name) =>
      "قاری " + name + " انتخاب شد. حالا نام سوره را بگویید تا تلاوت شروع شود.",
    reciterMissing:
      "بخش قاریان هنوز آماده نیست. لطفاً چند لحظه بعد دوباره نام قاری را بگویید.",
    closed: "راهنما بسته شد.",
    awake: "بله، بفرمایید. فرمان خود را بگویید.",
    thinking: "فکر می‌کنم…",
    silenceAgain: "صدایی شنیده نشد. لطفاً دوباره بگویید.",
    sttFailed:
      "صدای شما را گرفتم، اما تبدیل صدا به متن انجام نشد. لطفاً دوباره بگویید.",
    silenceClose:
      "صدایی شنیده نشد، پس رهنما را می‌بندم. برای فرمان تازه، دکمهٔ سبز را دوباره لمس کنید.",
    aiUnavailable:
      "ببخشید، راهنمای هوشمند اکنون جواب نداد. می‌توانید بگویید: سورهٔ یاسین را پخش کن، یا نام سوره‌ها را بگو، یا قاری عبدالباسط.",
    askQuestion: "بفرمایید، پرسش خود را بگویید.",
    recitationListeningClosed:
      "تلاوت شروع شد. برای فرمان تازه، دکمهٔ سبز را دوباره لمس کنید.",
  };

  /* The five guide commands, in panel order. A blind listener hears them
   * numbered in Dari words and answers by number or by the command itself,
   * instead of having to distinguish five buttons on the screen. */
  const MENU = [
    { word: "یک", label: "فرمان صوتی بدهید" },
    { word: "دو", label: "راهنمایی را دوباره بشنوید" },
    { word: "سه", label: "نام سوره‌ها را بشنوید" },
    { word: "چهار", label: "صدا را توقف دهید" },
    { word: "پنج", label: "بستن راهنما" },
  ];

  const RECITERS = [
    { edition: "ar.alafasy", name: "استاد مشاری العفاسی", pattern: /(العفاسی|عفاسی|مشاری)/ },
    { edition: "ar.abdulbasit", name: "استاد عبدالباسط عبدالصمد", pattern: /(عبدالباسط|عبد الباسط)/ },
    { edition: "ar.husary", name: "استاد محمود خلیل الحصری", pattern: /(الحصری|حصری|محمود خلیل)/ },
  ];

  /* Strip EVERY combining mark, not only the vowel signs: the surah
   * labels from the API carry Quranic annotation marks too, e.g.
   * «سُورَةُ آلِ عِمۡرَانَ» — the ۡ (U+06E1) survived the old
   * [ً-ٟ] range, was then turned into a space, and the label became
   * «عم ران», which never matches the spoken «عمران» (Qasim,
   * 2026-12-27: heard correctly, re-listened, آل عمران never
   * played). ٱ (U+0671, «ٱلْفَاتِحَةِ») likewise never matched the
   * spoken «الفاتحه». */
  const normalize = (value) =>
    String(value || "")
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .replace(/ـ/g, "")
      .replace(/ٱ/g, "ا")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/ۀ/g, "ه")
      .replace(/ة/g, "ه")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();

  let recognition = null;
  let guideOpen = false;
  let menuGeneration = 0;
  let consecutiveMisses = 0;
  let tapAnywhereArmed = true;
  let noSpeechRestarts = 0;
  let networkRestarts = 0;
  /* Recorder fallback state (see startRecorderFallback): used when the
   * browser exposes no working SpeechRecognition — notably in-app
   * WKWebView browsers on iOS, where webkitSpeechRecognition exists
   * but answers "service-not-allowed" (WebKit bug 239816), and
   * installed iOS PWAs. */
  let recorder = null;
  let recorderStream = null;
  let recorderTimer = null;
  let recorderCancelled = false;
  let sttUnavailable = false;
  /* True after the microphone was refused: the big switch then
   * retries the microphone inside the tap instead of closing the
   * guide, and the status line says so honestly. */
  let micBlocked = false;
  /* Microphone stream requested synchronously inside the switch tap
   * and held while the guide is open. iOS Safari refuses
   * getUserMedia outside a user gesture even when the site
   * permission is Allow — and the old flow only asked after the
   * ~52-second welcome/menu speech, long after the tap (Karem,
   * 2026-12-26: all settings enabled in Safari, still
   * «اجازهٔ میکروفون داده نشد»). Tracks are stopped when the guide
   * closes; while the guide speaks they are disabled, not stopped,
   * so no new request (and no new gesture) is needed afterwards. */
  let micStream = null;
  let micStreamPromise = null;
  /* Siri-like conversation state (Karem, 2026-12-26: «ارتباط گفت و
   * شنود باید مانند سیری کار کند… هر چیزی که می‌گوید باید جواب
   * دریافت کند»). lastSpokenText + lastSpeechEndedAt feed the echo
   * guard; consecutiveSilences closes the conversation after two
   * silences in a row; aiHistory gives the AI guide short memory. */
  let lastSpokenText = "";
  let lastSpeechEndedAt = 0;
  let consecutiveSilences = 0;
  let echoIgnoreCount = 0;
  let lastEchoText = "";
  let aiHistory = [];

  /* ---------- speech + announcements ---------- */

  const liveRegion = document.createElement("div");
  liveRegion.id = "tadabburDariGuideLive";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("role", "status");
  liveRegion.lang = "fa-AF";
  liveRegion.style.cssText =
    "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
  document.body.appendChild(liveRegion);

  function announce(text) {
    liveRegion.textContent = "";
    window.setTimeout(() => { liveRegion.textContent = text; }, 50);
  }

  async function say(text, spokenText) {
    /* The microphone must be fully closed while the guide speaks:
     * recognition running over the guide voice hears the guide
     * itself, restarts with beeps, and can re-trigger commands —
     * part of the choppy "dad dad dad" on iPhone. Listening is
     * re-opened explicitly after each spoken answer. */
    stopListening();
    setMicTracksEnabled(false);
    lastSpokenText = spokenText || text;
    setGuideStatus(
      text.length > 140 ? text.slice(0, 140) + "…" : text
    );
    try {
    if (window.TadabburTranslationVoice?.speakText) {
      /* Do not also put the text in the aria-live region: a screen
       * reader (TalkBack/VoiceOver) would speak it at the same time as
       * the guide voice, and the two overlapping voices sound like
       * choppy stuttering. The live region is only for short status
       * notes and for when no spoken voice is available. */
      return await window.TadabburTranslationVoice.speakText(spokenText || text);
    }
    announce(text);
    await delay(Math.min(8000, Math.max(1200, text.length * 70)));
    return true;
    } finally {
      lastSpeechEndedAt = Date.now();
    }
  }

  /* Wait until ~800ms after the guide finished speaking before the
   * microphone opens, so the tail of the guide's own voice (speaker
   * reverb, recognition path) is not heard as a command — Karem's
   * screenshot showed «شنیدم: توقف», likely the menu's own words. */
  async function waitForEchoGap() {
    const wait = 800 - (Date.now() - lastSpeechEndedAt);
    if (wait > 0) await delay(wait);
  }

  /* True when a transcript is the guide hearing itself: contained
   * in the last spoken text, or a menu/cue phrase. The same echo is
   * ignored at most twice in a row, so a real repeated command
   * (e.g. «توقف») still gets through on the third try. */
  function isEchoOfGuide(rawText) {
    const heard = normalize(rawText);
    if (!heard) return false;
    const spoken = normalize(lastSpokenText);
    /* Only against what the guide actually just said (menu, cue,
     * answer) — never against menu phrases in general, or a real
     * «فرمان صوتی» / «نام سوره‌ها» command would be swallowed. */
    const matches =
      spoken && (spoken.includes(heard) || heard.includes(spoken));
    if (!matches) {
      echoIgnoreCount = 0;
      lastEchoText = "";
      return false;
    }
    if (heard === lastEchoText) echoIgnoreCount += 1;
    else { lastEchoText = heard; echoIgnoreCount = 1; }
    return echoIgnoreCount <= 2;
  }

  /* Silence is answered too: once with a retry prompt, and after
   * two silences in a row the conversation closes cleanly by voice
   * instead of listening forever. */
  async function handleSilence() {
    setHeardDiagnostic("صدایی شنیده نشد");
    consecutiveSilences += 1;
    if (!guideOpen) return;
    if (consecutiveSilences >= 2) {
      consecutiveSilences = 0;
      await say(TEXT.silenceClose);
      return toggleGuide(false, { byVoice: true });
    }
    /* Status says no sound was heard; the spoken retry cue is the
     * bundled listening clip, so it starts at once instead of
     * waiting on cloud TTS while the listener speaks into disabled
     * tracks (screenshot 2026-12-27: «صدا: ابری» + silence). */
    await say(TEXT.silenceAgain, TEXT.nowSpeak);
    if (guideOpen) startListening({ noCue: true });
  }

  /* Speak a message AND show it as the status line. Plain say()
   * leaves the previous status on screen — after a microphone
   * refusal the page kept claiming «گوش می‌کنم» while nothing was
   * listening (Karem's screenshot, 2026-12-26). */
  async function sayStatus(text) {
    setGuideStatus(text);
    announce(text);
    return say(text);
  }

  /* Small diagnostic line under the switch: the real error name
   * (e.g. «خطا: NotAllowedError»), so a screenshot identifies the
   * exact failure instead of every error looking like a refused
   * permission. */
  let micDiagnosticText = "";
  let unlockDiagnosticText = "";
  let modeDiagnosticText = "";
  let captureDiagnosticText = "";
  /* Last command decision («فرمان: پخش آل عمران» / «فرمان: سوره
   * شناخته نشد» / «فرمان: خطای پخش …»): capture and STT can both
   * succeed while routing silently drops the command into the AI
   * fallback and re-listens (2026-12-27) — this field makes one
   * screenshot show which decision was taken. */
  let commandDiagnosticText = "";
  let playerDiagnosticText = "";
  function renderDiagnostics() {
    const el = document.getElementById("tadabburDariGuideMicError");
    if (el) {
      el.textContent = [micDiagnosticText, unlockDiagnosticText, modeDiagnosticText,
        commandDiagnosticText, playerDiagnosticText, captureDiagnosticText].filter(Boolean).join(" · ");
    }
  }
  function setCommandDiagnostic(text) {
    commandDiagnosticText = text || "";
    renderDiagnostics();
  }
  function setModeDiagnostic(mode) {
    modeDiagnosticText = mode ? "حالت: " + mode : "";
    renderDiagnostics();
  }
  /* Switch is OFF (dim, not pulsing, aria-pressed=false) until a
   * real tap opens the guide. Karem, 2026-12-26: on opening the
   * app the switch already looked on, yet he still had to press
   * it to start — that was the auto-start session below. */
  function updateSwitchUI(open) {
    const el = document.getElementById("tadabburDariGuideButton");
    if (!el) return;
    el.classList.toggle("tq-on", Boolean(open));
    el.classList.toggle("tq-off", !open);
    if (!open) el.classList.remove("tq-listening");
    el.setAttribute("aria-expanded", String(Boolean(open)));
    el.setAttribute("aria-pressed", String(Boolean(open)));
  }
  function setMicDiagnostic(errorName, stage) {
    micDiagnosticText = errorName
      ? "خطا: " + errorName + (stage ? " · " + stage : "")
      : "";
    renderDiagnostics();
  }
  function setUnlockDiagnostic(text) {
    unlockDiagnosticText = text || "";
    renderDiagnostics();
  }

  /* Capture diagnostic (Karem, 2026-12-27: «صدا را نمی‌گیرد» with
   * only «صدایی شنیده نشد» on screen): which path listened, the
   * loudest mic level seen, recorded size/duration, track state and
   * the transcription result — so one screenshot locates the step
   * instead of every failure looking like silence. */
  function setCaptureDiagnostic(text) {
    captureDiagnosticText = text || "";
    renderDiagnostics();
  }
  function trackStateText(stream) {
    const track = stream?.getAudioTracks?.()[0] || stream?.getTracks?.()[0];
    if (!track) return "ترک: نیست";
    return "ترک: " + track.readyState +
      (track.enabled ? "/روشن" : "/خاموش") +
      (track.muted ? "/بی‌صدا" : "");
  }

  function setHeardDiagnostic(text) {
    const el = document.getElementById("tadabburDariGuideHeard");
    if (el) el.textContent = text || "";
  }
  function setListeningUI(on) {
    document.getElementById("tadabburDariGuideButton")
      ?.classList.toggle("tq-listening", Boolean(on));
    if (!on) {
      const bar = document.getElementById("tadabburDariGuideLevelBar");
      if (bar) bar.style.width = "0%";
    }
  }

  /* The app sets navigator.audioSession.type = "playback" for
   * recitation (index.html). WebKit then rejects getUserMedia with
   * InvalidStateError ("AudioSession category is not compatible
   * with audio capture") even when the site microphone permission
   * is Allow — exactly Karem's Safari screenshot, 2026-12-26.
   * Capture needs "play-and-record"; restore "playback" when the
   * guide closes so recitation keeps its session. */
  function setAudioSessionForCapture() {
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = "play-and-record";
      }
    } catch (_) {}
  }
  function restorePlaybackAudioSession() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (_) {}
  }

  function micErrorText(error) {
    const name = (error && error.name) || "";
    if (name === "NotFoundError" || name === "DevicesNotFoundError" ||
        name === "OverconstrainedError") return TEXT.micNotFound;
    if (name === "NotReadableError" || name === "TrackStartError" ||
        name === "AbortError") return TEXT.micBusy;
    if (name === "InvalidStateError") return TEXT.micInvalidState;
    return TEXT.micDenied;
  }

  /* One shared AudioContext for the level meter, created/resumed
   * inside a tap. A fresh context created after the spoken cue is
   * outside the gesture on iOS and can stay suspended, so the
   * analyser reads zero forever and speech is never detected. */
  let levelContext = null;
  function primeLevelContext() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!levelContext) levelContext = new AudioCtx();
      levelContext.resume?.().catch?.(() => {});
    } catch (_) {}
  }

  function micStreamAlive() {
    return Boolean(
      micStream &&
      micStream.getTracks().some((track) => track.readyState === "live")
    );
  }

  function setMicTracksEnabled(enabled) {
    if (!micStream) return;
    micStream.getTracks().forEach((track) => { track.enabled = enabled; });
  }

  function stopMicStream() {
    if (micStream) {
      micStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (_) {}
      });
      if (recorderStream === micStream) recorderStream = null;
      micStream = null;
    }
    micStreamPromise = null;
    restorePlaybackAudioSession();
  }

  /* Keep the recitation element (#audio, built by tv-connect.js)
   * PLAYING from the original switch tap until the voice command
   * swaps its source to the surah. PR #49's unlock — a muted,
   * zero-sample data-URI wav, paused again after 60 ms with the
   * src removed, and marked done before its promise settled —
   * did not take on Karem's iPad (2026-12-26 08:48 screenshot:
   * «خطای پخش: NotAllowedError», mic indicator still on). An
   * element that is audibly playing when its src is swapped is
   * the strongest state iOS offers: the later play() is a
   * continuation, not a fresh autoplay. The clip is real silent
   * samples (1 s, looped, volume 0), so nothing is heard; the
   * guide voice uses its own element and never pauses this one.
   * A recitation already playing, or paused mid-ayah with a real
   * src, is never clobbered. */
  let keepAliveActive = false;
  let keepAliveFailed = false;
  let keepAliveSrc = "";
  let keepAlivePrevSrc = "";
  let keepAlivePrevTime = 0;
  function silentClipUrl() {
    if (keepAliveSrc) return keepAliveSrc;
    const rate = 8000;
    const frames = rate; // one second of silence, looped
    const buffer = new ArrayBuffer(44 + frames * 2);
    const view = new DataView(buffer);
    const writeText = (offset, text) => {
      for (let i = 0; i < text.length; i++) {
        view.setUint8(offset + i, text.charCodeAt(i));
      }
    };
    writeText(0, "RIFF");
    view.setUint32(4, 36 + frames * 2, true);
    writeText(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, frames * 2, true);
    // Sample bytes stay zero: silence.
    keepAliveSrc = URL.createObjectURL(
      new Blob([buffer], { type: "audio/wav" })
    );
    return keepAliveSrc;
  }
  function startRecitationKeepAlive() {
    const audio = document.getElementById("audio");
    if (!audio) {
      keepAliveFailed = true;
      setUnlockDiagnostic("باز: نه (بدون پخش‌کننده) · مرحله: لمس");
      return;
    }
    if (keepAliveActive && !audio.paused) return;
    keepAliveFailed = false;
    setUnlockDiagnostic("باز: … · مرحله: لمس");
    const src = audio.getAttribute("src") || "";
    if (!audio.paused) {
      /* Real recitation already playing: already unlocked. */
      setUnlockDiagnostic("باز: بله · مرحله: لمس");
      return;
    }
    /* A paused element with a real src is NOT unlocked in the
     * in-app WKWebView (Qasim, 2026-12-27: diagnostic «باز: آماده»,
     * then «خطای پخش: NotAllowedError» — the TV queue prep had
     * loaded ayah 1 into #audio paused, this branch assumed an
     * earlier gesture still counted, and the surah swap landed on
     * a stopped element outside any tap). Always start the silent
     * loop; remember the previous src/place and restore it if the
     * guide closes with no recitation command. */
    if (src && src !== keepAliveSrc) {
      keepAlivePrevSrc = src;
      keepAlivePrevTime = audio.currentTime || 0;
    }
    try {
      audio.loop = true;
      audio.muted = false;
      audio.volume = 0;
      audio.dataset.tadabburKeepAlive = "yes";
      if (audio.src !== silentClipUrl()) audio.src = keepAliveSrc;
      const played = audio.play();
      keepAliveActive = true;
      if (played && typeof played.then === "function") {
        played.then(() => setUnlockDiagnostic("باز: بله · مرحله: لمس")).catch((error) => {
          /* Retry once with a real recitation file, muted: some
           * WebKit builds refuse data/blob media as an unlock. */
          try {
            audio.muted = true;
            audio.src =
              "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3";
            const retry = audio.play();
            if (retry && typeof retry.then === "function") {
              retry.then(() => setUnlockDiagnostic("باز: بله · مرحله: لمس"))
                .catch((retryError) => {
                  keepAliveActive = false;
                  keepAliveFailed = true;
                  setUnlockDiagnostic(
                    "باز: نه (" + (retryError?.name || error?.name || "Error") + ") · مرحله: لمس"
                  );
                });
            }
          } catch (_) {
            keepAliveActive = false;
            keepAliveFailed = true;
            setUnlockDiagnostic("باز: نه (" + (error?.name || "Error") + ") · مرحله: لمس");
          }
        });
      } else {
        setUnlockDiagnostic("باز: بله · مرحله: لمس");
      }
    } catch (error) {
      keepAliveActive = false;
      keepAliveFailed = true;
      setUnlockDiagnostic("باز: نه (" + (error?.name || "Error") + ") · مرحله: لمس");
    }
  }
  /* Guide closed with no recitation command: stop the silent
   * loop and hand the element back exactly as found. When a
   * recitation command runs, the player itself clears loop /
   * volume / muted while swapping the src (index.html). */
  function stopRecitationKeepAlive() {
    const audio = document.getElementById("audio");
    keepAliveActive = false;
    if (!audio || audio.dataset.tadabburKeepAlive !== "yes") return;
    try {
      audio.pause();
      audio.loop = false;
      audio.muted = false;
      audio.volume = 1;
      delete audio.dataset.tadabburKeepAlive;
      if (keepAlivePrevSrc) {
        audio.src = keepAlivePrevSrc;
        try { audio.currentTime = keepAlivePrevTime; } catch (_) {}
        keepAlivePrevSrc = "";
        keepAlivePrevTime = 0;
      } else if (audio.src === keepAliveSrc) {
        audio.removeAttribute("src");
      }
    } catch (_) {}
  }

  /* Speak, but never let the spoken confirmation hold recitation
   * hostage: the playing text contains the surah name, so it is not
   * a bundled clip and goes to the cloud voice, whose quota retries
   * can take tens of seconds (3 attempts, 15 s timeouts, backoff)
   * before the device-voice fallback. The old flow awaited that
   * whole chain BEFORE dispatching play-surah, so on Karem's device
   * the guide showed «…را پخش می‌کنم» with «صدا: —» and nothing
   * played. Bounded wait, then silence the guide and play. */
  async function sayBounded(text, maxMs = 6000) {
    let timer = null;
    const finished = await Promise.race([
      say(text).then(() => true).catch(() => false),
      new Promise((resolve) => {
        timer = window.setTimeout(() => resolve(false), maxMs);
      }),
    ]);
    if (timer) window.clearTimeout(timer);
    if (!finished) stopSpeaking();
    return finished;
  }

  /* Hand the device over to recitation: microphone fully stopped
   * (orange indicator off, no ducking/earpiece routing from a held
   * play-and-record session), playback audio session restored,
   * guide speech stopped, conversation closed. The next tap
   * anywhere (or on the switch) opens the guide again. */
  function endConversationForRecitation(statusText) {
    cancelMenu();
    stopListening();
    stopSpeaking();
    stopMicStream();
    guideOpen = false;
    micBlocked = false;
    recitationHandedOff = true;
    /* NOT armed yet: the play-surah handler below synthetically
     * clicks the reader navigation, and that click used to bubble
     * into the tap-anywhere handler and reopen this guide over
     * the recitation. Tap-anywhere re-arms only once playback
     * has actually started (see playback-started). */
    tapAnywhereArmed = false;
    panel.classList.remove("open");
    updateSwitchUI(false);
    if (statusText) setGuideStatus(statusText);
  }

  /* True from the moment a recitation command hands the device
   * over until the listener explicitly taps the switch again.
   * While set, nothing may re-open the microphone or speak over
   * the qari (Karem, 2026-12-26: recitation stopped after the
   * Basmala and the status showed «صدایی شنیده نشد» — the guide
   * had listened again during recitation). */
  let recitationHandedOff = false;
  let lastVoiceSurah = null;
  let lastVoiceMode = "continuous";
  async function playSurahByVoice(surah, withTranslation = false) {
    lastVoiceSurah = surah;
    lastVoiceMode = withTranslation ? "translation" : "continuous";
    setModeDiagnostic(withTranslation ? "با ترجمه" : "پیوسته");
    setCommandDiagnostic("فرمان: پخش " +
      String(surah.arabicName || "").replace(/^سور[هة]\s*/, "") +
      (withTranslation ? " با ترجمه" : ""));
    /* Dispatch FIRST, no awaited spoken confirmation: the
     * confirmation text contains the surah name, so it is not a
     * bundled clip and went to cloud TTS (bounded at 6 s, but the
     * guide voice element playing in between can interrupt the
     * silent keep-alive in WKWebView, and every second of delay
     * moves play() further from the tap). The recitation itself
     * is the confirmation; the status line still shows the words.
     * Microphone tracks stopped and playback session restored
     * BEFORE the player is asked to play (orange indicator off);
     * the keep-alive element is left playing for the src swap. */
    const playerEl = document.getElementById("audio");
    playerDiagnosticText = playerEl
      ? "پخش‌کننده: " + (playerEl.paused ? "ایستاده" : "در حال پخش") +
        " · آماده:" + playerEl.readyState
      : "پخش‌کننده: نیست";
    renderDiagnostic();
    endConversationForRecitation(TEXT.playing(surah.arabicName, withTranslation));
    window.dispatchEvent(new CustomEvent("tadabbur:play-surah", {
      detail: { surah: surah.value, mode: lastVoiceMode }
    }));
  }

  /* Last-resort fallback if iOS still refuses the voice-triggered
   * play(): one tap ANYWHERE (a blind listener cannot find a
   * small button) starts the recitation inside that tap. The
   * primary path above needs no extra tap at all. */
  let pendingPlayArmed = false;
  let pendingPlayTapHandler = null;
  function disarmPendingPlay() {
    pendingPlayArmed = false;
    if (pendingPlayTapHandler) {
      document.removeEventListener("click", pendingPlayTapHandler, true);
      pendingPlayTapHandler = null;
    }
  }
  function armPendingPlay() {
    if (pendingPlayArmed) return;
    pendingPlayArmed = true;
    const onTap = (event) => {
      if (!event.isTrusted) return; // synthetic clicks are not the listener
      if (event.target?.closest?.("input,select,textarea")) return;
      disarmPendingPlay();
      event.preventDefault();
      event.stopPropagation();
      stopSpeaking();
      stopMicStream();
      const audio = document.getElementById("audio");
      const src = audio?.getAttribute("src") || "";
      if (audio && src && src !== keepAliveSrc && audio.paused) {
        /* The ayah file is already loaded; play it in this tap. */
        try {
          audio.loop = false;
          audio.muted = false;
          audio.volume = 1;
          delete audio.dataset.tadabburKeepAlive;
        } catch (_) {}
        const played = audio.play();
        if (played && typeof played.catch === "function") {
          played.catch(() => {
            if (lastVoiceSurah) {
              window.dispatchEvent(new CustomEvent("tadabbur:play-surah", {
                detail: { surah: lastVoiceSurah.value, mode: lastVoiceMode },
              }));
            }
          });
        }
      } else if (lastVoiceSurah) {
        window.dispatchEvent(new CustomEvent("tadabbur:play-surah", {
          detail: { surah: lastVoiceSurah.value, mode: lastVoiceMode },
        }));
      }
    };
    pendingPlayTapHandler = onTap;
    document.addEventListener("click", onTap, true);
  }

  /* Honest playback failure: the player reports the real error
   * name; show and speak it instead of claiming recitation, and
   * arm the one-tap-anywhere fallback. */
  window.addEventListener("tadabbur:playback-error", (event) => {
    const name = event.detail?.name || "Error";
    const message =
      "خطای پخش: " + name +
      ". یک بار صفحه را لمس کنید تا تلاوت پخش شود.";
    setMicDiagnostic(name, "پخش");
    setCommandDiagnostic("فرمان: خطای پخش " + name);
    if (event.detail?.playerState) {
      playerDiagnosticText = "پخش‌کننده: " + event.detail.playerState;
      renderDiagnostic();
    }
    setGuideStatus(message);
    armPendingPlay();
    say(message).catch(() => {});
  });
  window.addEventListener("tadabbur:playback-started", () => {
    disarmPendingPlay();
    keepAliveActive = false;
    setMicDiagnostic("");
    setCommandDiagnostic("فرمان: تلاوت شروع شد");
    setGuideStatus(TEXT.recitationListeningClosed);
    /* Recitation is really playing and the microphone stays
     * closed. Only now may a deliberate tap anywhere reopen the
     * guide for the next command. */
    if (recitationHandedOff) tapAnywhereArmed = true;
  });
  /* A single ayah failed and the player skipped onward by itself:
   * show it in the diagnostic line only — never speak over the
   * recitation, never reopen the microphone for it. */
  window.addEventListener("tadabbur:playback-advance-error", (event) => {
    const ayah = event.detail?.ayah;
    const name = event.detail?.name || "Error";
    setMicDiagnostic(name, "آیهٔ " + ayah);
  });

  /* Ask for the microphone. This must be *called* synchronously
   * inside a tap handler: getUserMedia itself is invoked before
   * this function returns, while the browser still counts the tap
   * as a user gesture. The granted stream is then held and reused
   * for every recorded command until the guide closes. */
  function requestMicrophone() {
    if (micStreamAlive()) return Promise.resolve(micStream);
    if (micStreamPromise) return micStreamPromise;
    if (!navigator.mediaDevices?.getUserMedia) {
      const error = new Error("getUserMedia is not supported");
      error.name = "NotSupportedError";
      return Promise.reject(error);
    }
    /* Before the request, always: a "playback" audio session makes
     * WebKit reject capture with InvalidStateError. */
    setAudioSessionForCapture();
    micStreamPromise = navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },
        },
      })
      .then((stream) => {
        micStream = stream;
        micBlocked = false;
        setMicDiagnostic("");
        stream.getTracks().forEach((track) => {
          track.addEventListener?.("ended", () => {
            if (micStream === stream) {
              micStream = null;
              micStreamPromise = null;
            }
          });
        });
        return stream;
      })
      .catch((error) => {
        micStreamPromise = null;
        throw error;
      });
    return micStreamPromise;
  }

  /* Auto-start on page load was refused: close quietly and fall
   * back to tap-anywhere. Never marks the microphone blocked —
   * no tap has happened yet, so nothing was really refused. */
  function closeGuideSilently() {
    guideOpen = false;
    micBlocked = false;
    tapAnywhereArmed = true;
    stopMicStream();
    stopRecitationKeepAlive();
    document.getElementById("tadabburDariGuidePanel")
      ?.classList.remove("open");
    updateSwitchUI(false);
  }

  /* Speak several texts as one smooth sequence with clear pauses (the
   * numbered menu, the surah names) instead of one speak() call per
   * chunk, which cancelled the voice and waited on the network between
   * every short fragment. */
  async function saySequence(texts, pauseMs = 500) {
    stopListening(); // see say(): never listen over the guide voice
    setMicTracksEnabled(false);
    lastSpokenText = texts.join(" ");
    try {
    if (window.TadabburTranslationVoice?.speakSequence) {
      return await window.TadabburTranslationVoice.speakSequence(texts, pauseMs);
    }
    for (const text of texts) {
      if (!(await say(text))) return false;
      await delay(pauseMs);
    }
    return true;
    } finally {
      lastSpeechEndedAt = Date.now();
    }
  }

  function stopSpeaking() {
    window.TadabburTranslationVoice?.cancel?.();
    window.speechSynthesis?.cancel?.();
  }

  const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  /* Read the five commands one by one, numbered in Dari words with a clear
   * pause between each. Returns false if the guide was closed or the menu
   * was interrupted meanwhile, so the caller does not open the microphone
   * over a closed guide. */
  async function speakMenu(prefixTexts = []) {
    const generation = ++menuGeneration;
    const alive = () => guideOpen && generation === menuGeneration;
    /* Welcome/help, intro and the five numbered commands go out as ONE
     * sequence: numbered in Dari words with a clear 500 ms pause, but
     * without cancelling the voice or waiting on the network between
     * each short fragment. */
    const finished = await saySequence(
      [
        ...prefixTexts,
        TEXT.menuIntro,
        ...MENU.map((item) => item.word + ". " + item.label + "."),
      ],
      500
    );
    return finished && alive();
  }

  function cancelMenu() {
    menuGeneration += 1;
  }

  /* ---------- surah list from the existing player select ---------- */

  function surahOptions() {
    const select = document.getElementById("surah");
    if (!select) return [];
    return Array.from(select.options)
      .map((option) => {
        const label = option.textContent || "";
        const arabicName = label
          .split("(")[0]
          .replace(/^\s*\d+\s*[-ـ.]?\s*/, "")
          .trim();
        const englishName = (label.split("(")[1] || "").replace(")", "").trim();
        return { value: Number(option.value), arabicName, englishName, label };
      })
      .filter((row) => row.value >= 1 && row.value <= 114 && row.arabicName);
  }

  /* Spoken names that differ from the API label: «یاسین» for يسٓ,
   * «طاها» for طه, «صاد»/«قاف» for the single-letter surahs, and
   * the Dari final-ا forms شورا/اعلا/ضحا/زلزال. Without these the
   * command fell through to the AI fallback and re-listened. */
  const SURAH_ALIASES = {
    3: ["عمران"], 20: ["طاها"], 36: ["یاسین"], 38: ["صاد"],
    42: ["شورا"], 50: ["قاف"], 87: ["اعلا"], 93: ["ضحا"],
    99: ["زلزال"],
  };

  function findSurah(commandText) {
    let best = null;
    for (const row of surahOptions()) {
      /* Labels look like «سورة البقرة», but people say «سورهٔ بقره»: also
       * match without the leading سوره and without the article ال.
       * Variants are trimmed: the article-stripped « عمران» used to
       * keep its leading space, so a command starting with the name
       * itself never matched. */
      const names = [normalize(row.arabicName), normalize(row.englishName),
        ...(SURAH_ALIASES[row.value] || []).map(normalize)]
        .flatMap((name) => {
          const bare = name.replace(/^سور[هة] /, "");
          return [name, bare, bare.replace(/(^| )ال/g, "$1")];
        })
        .map((name) => name.trim())
        .filter((name) => name.length >= 2);
      for (const name of names) {
        if (commandText.includes(name) && (!best || name.length > best.nameLength)) {
          best = { ...row, nameLength: name.length };
        }
      }
    }
    return best;
  }

  async function readSurahNames() {
    const rows = surahOptions();
    if (!rows.length) return say(TEXT.noSurahList);
    // Read in small groups as one smooth sequence (next group fetched
    // while the current one plays); the stop button or a new command
    // still interrupts at any time. No spoken numbers: the voice
    // shouted "one, two, three" (Qasim, 2026-12-24).
    const chunks = [TEXT.surahIntro];
    for (let i = 0; i < rows.length; i += 5) {
      chunks.push(
        rows
          .slice(i, i + 5)
          .map((row) => "سورهٔ " + row.arabicName)
          .join("، ") + "."
      );
    }
    await saySequence(chunks, 350);
  }

  /* ---------- player controls ---------- */

  function clickPlayerButton(id) {
    const button = document.getElementById(id);
    if (button) button.click();
    return Boolean(button);
  }

  function currentSurahAyah() {
    // Best effort: the player keeps the current surah in #surah; the ayah is
    // read from common data attributes / globals when present.
    const select = document.getElementById("surah");
    const surah = select ? Number(select.value) : NaN;
    const ayah = Number(
      window.TadabburCurrentAyah ||
        document.querySelector("[data-current-ayah]")?.dataset.currentAyah ||
        1
    );
    return { surah, ayah: Number.isFinite(ayah) && ayah > 0 ? ayah : 1 };
  }

  /* ---------- Dari voice commands ---------- */

  /* A bare number (Dari word or digit), optionally after شماره/فرمان,
   * selects one of the five menu commands. Anything longer is left to the
   * phrase matching below, so e.g. a surah number is never swallowed. */
  function menuNumber(command) {
    const match = command.match(
      /^(?:شماره |فرمان )?(یک|اولی|دو|دومی|سه|سومی|چهار|چهارمی|پنج|پنجمی|1|۱|2|۲|3|۳|4|۴|5|۵)$/
    );
    if (!match) return 0;
    const words = {
      "یک": 1, "اولی": 1, "1": 1, "۱": 1,
      "دو": 2, "دومی": 2, "2": 2, "۲": 2,
      "سه": 3, "سومی": 3, "3": 3, "۳": 3,
      "چهار": 4, "چهارمی": 4, "4": 4, "۴": 4,
      "پنج": 5, "پنجمی": 5, "5": 5, "۵": 5,
    };
    return words[match[1]] || 0;
  }

  async function runMenuCommand(number) {
    /* Panel-button tap: keep-alive FIRST, synchronously in the
     * gesture, before mic/TTS prime — nothing may pause #audio
     * during the conversation. From a voice command it is
     * already playing and this returns at once. */
    if (guideOpen && number >= 1 && number <= 3) startRecitationKeepAlive();
    window.TadabburTranslationVoice?.prime?.();
    consecutiveMisses = 0;
    if (number >= 1 && number <= 3) {
      /* Inside the panel-button tap, before any speech: secure the
       * microphone stream while the tap still counts as a gesture.
       * From a voice command the held stream is simply reused. */
      const micPromise = requestMicrophone();
      micPromise.catch(() => {});
      if (number === 1) {
        try {
          await micPromise;
        } catch (error) {
          if (error?.name !== "NotSupportedError" ||
              !(window.SpeechRecognition || window.webkitSpeechRecognition)) {
            micBlocked = true;
            setMicDiagnostic(error?.name || "Error", "میکروفون");
            return sayStatus(micErrorText(error));
          }
        }
        if (guideOpen) startListening();
        return;
      }
    }
    if (number === 2) {
      if (guideOpen && (await speakMenu([TEXT.helpScript]))) startListening();
      return;
    }
    if (number === 3) {
      await readSurahNames();
      if (guideOpen) startListening();
      return;
    }
    if (number === 4) {
      cancelMenu();
      stopSpeaking();
      lastSpeechEndedAt = Date.now();
      announce(TEXT.stopped);
      setGuideStatus(TEXT.listening);
      /* Voice stopped, conversation continues: listen again with
       * no spoken cue (the user just asked for silence). */
      if (guideOpen) startListening({ noCue: true });
      return;
    }
    if (number === 5) {
      await say(TEXT.closed);
      return toggleGuide(false, { byVoice: true });
    }
  }

  function selectReciter(command) {
    const reciter = RECITERS.find((row) => row.pattern.test(command));
    if (!reciter) return null;
    const card = document.querySelector(
      '.reciter-card[data-edition="' + reciter.edition + '"]'
    );
    if (!card) return say(TEXT.reciterMissing).then(() => {
      if (guideOpen) startListening();
    });
    card.click();
    return say(TEXT.reciterSelected(reciter.name)).then(() => {
      if (guideOpen) startListening();
    });
  }

  /* After a misunderstood command, listen again — but only twice in a
   * row. Without this cap, the microphone can hear the guide's own
   * voice, misunderstand it, apologise, and listen again forever,
   * with a recognition beep on every cycle. */
  async function relistenAfterMiss() {
    /* Only empty input reaches here now: every real utterance is
     * either a known command or a question for the AI guide. */
    return handleSilence();
  }

  /* General questions go to the app's existing AI guide — the same
   * Supabase quran-guide function quran-assistant.js uses
   * (POST {message, language:"prs", history} -> {answer}), verified
   * live 2026-12-26. The answer is spoken, then listening resumes:
   * no utterance ends in silence. Quota honesty: AI answers and
   * their spoken voice share the Gemini quota; on failure the
   * listener hears a clear Dari fallback with examples instead. */
  async function answerWithAi(question) {
    setCommandDiagnostic("فرمان: پرسش");
    setGuideStatus(TEXT.thinking);
    announce(TEXT.thinking);
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 45000);
      let response;
      try {
        response = await fetch(
          "https://qwneuagotrskouuwikak.supabase.co/functions/v1/quran-guide",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: question,
              language: "prs",
              history: aiHistory,
            }),
            signal: controller.signal,
          }
        );
      } finally {
        window.clearTimeout(timeout);
      }
      const data = await response.json().catch(() => null);
      const answer = String(data?.answer || "").trim();
      if (!response.ok || !answer) throw new Error("quran-guide");
      aiHistory.push(
        { role: "user", content: question },
        { role: "assistant", content: answer }
      );
      aiHistory = aiHistory.slice(-8);
      await say(answer.length > 1200 ? answer.slice(0, 1200) : answer);
    } catch (_) {
      await say(TEXT.aiUnavailable);
    }
    if (guideOpen) startListening();
  }

  async function handleCommand(rawText) {
    let command = normalize(rawText);
    if (!command) {
      return relistenAfterMiss();
    }
    consecutiveSilences = 0;
    if (isEchoOfGuide(rawText)) {
      setCommandDiagnostic("فرمان: صدای رهنما");
      /* The guide heard itself, not the user: listen again without
       * counting it as silence or a missed command. */
      if (guideOpen) startListening({ noCue: true });
      return;
    }
    if (/(خداحافظ|بستن رهنما|رهنما را ببند|ببند رهنما|گفتگو تمام)/.test(command)) {
      return runMenuCommand(5);
    }
    if (/^(رهنما|پنج فرمان|فرمان ها|فرمان‌ها)$/.test(command) ||
        /(پنج فرمان را بگو|فرمان ها را بگو)/.test(command)) {
      if (guideOpen && (await speakMenu([]))) startListening();
      return;
    }

    /* Siri-like wake phrase: «سلام تدبر» (or just «تدبر») makes the
     * guide answer by voice and listen for the command. A command
     * spoken right after the wake phrase runs at once, and direct
     * commands without the wake phrase keep working too. */
    const wake = command.match(/^(?:سلام |هی |ای )?(?:تدبر)(?: القرآن)?(?: |$)/);
    if (wake) {
      consecutiveMisses = 0;
      command = command.slice(wake[0].length).trim();
      if (!command) {
        await say(TEXT.awake);
        if (guideOpen) startListening();
        return;
      }
    }

    /* The five menu commands first, by number or by their own words, so
     * the broader patterns below cannot swallow them: «صدا را توقف دهید»
     * must stop the guide voice, not pause the recitation, and «بستن
     * راهنما» must close the guide, not repeat the help. */
    const number = menuNumber(command);
    if (number) return runMenuCommand(number);
    if (/(بستن راهنما|راهنما را ببند|ببند راهنما)/.test(command)) {
      return runMenuCommand(5);
    }
    if (/(صدا را توقف|خاموش|بس است|ساکت)/.test(command)) {
      return runMenuCommand(4);
    }
    if (/(راهنمایی را دوباره|راهنما را دوباره|دوباره بشنوید)/.test(command)) {
      return runMenuCommand(2);
    }
    if (/(نام سوره|فهرست سوره|سوره ها را بگو|سوره‌ها را بگو|نام سوره‌ها را بشنوید)/.test(command)) {
      return runMenuCommand(3);
    }
    if (/(فرمان صوتی)/.test(command)) {
      return runMenuCommand(1);
    }
    /* A listener who does not know surah names (Qasim, 2026-12-26):
     * offer a few beloved surahs with their meaning, then listen.
     * He only repeats the name he likes and it plays. */
    if (/(نمی دانم|نمی‌دانم|کدام سوره|چه سوره|سوره دلخواه|پیشنهاد)/.test(command)) {
      await say(
        "اشکال ندارد. چند سورهٔ محبوب را می‌گویم؛ هر کدام را پسندیدید، نامش را بگویید تا پخش کنم. " +
        "سورهٔ فاتحه، آغاز قرآن. سورهٔ یاسین، قلب قرآن. سورهٔ ملک، برای شب. " +
        "سورهٔ کهف، برای روز جمعه. سورهٔ رحمن، با صدای زیبا. سورهٔ اخلاص، کوتاه و پرثواب. " +
        "حالا نام سورهٔ دلخواه خود را بگویید، یا بگویید نام سوره‌ها را بگو تا همه را یکی‌یکی بشنوید."
      );
      if (guideOpen) startListening();
      return;
    }

    /* «روی تلویزیون پخش کن» — the same one-button TV action as
     * the compact TV block, for a blind listener. Checked before
     * the surah/reciter patterns so «پخش کن» cannot swallow it.
     * The browser still shows its own AirPlay/Cast picker (system
     * UI, VoiceOver-accessible); the guide speaks exactly what
     * happened and never claims the TV is playing before it is. */
    if (/(تلویزیون|تلوزیون|airplay|اییرپلی)/i.test(command) &&
        /(پخش|بفرست|وصل|نشان|بینداز|بزن|باز کن)/.test(command)) {
      const tvSurah = findSurah(command);
      const surahSelect = document.getElementById("surah");
      if (tvSurah && surahSelect && surahSelect.value !== tvSurah.value) {
        surahSelect.value = tvSurah.value;
        surahSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const playOnTv = window.TadabburTv?.playOnTv;
      if (typeof playOnTv !== "function") {
        await say("دکمهٔ پخش روی تلویزیون هنوز آماده نیست. لطفاً صفحهٔ قرآن کریم را باز کنید و دوباره بگویید.");
        if (guideOpen) startListening();
        return;
      }
      /* Release the microphone and restore the playback session
       * before the TV action, exactly as for local recitation. */
      stopListening();
      stopSpeaking();
      stopMicStream();
      let result = null;
      try { result = playOnTv(); } catch (_) { result = null; }
      const message = result?.message ||
        "پخش روی تلویزیون آغاز نشد؛ لطفاً دکمهٔ سبز پخش روی تلویزیون را لمس کنید.";
      if (result && (result.path === "airplay-picker" ||
                     result.path === "airplay-playing" ||
                     result.path === "cast")) {
        /* Picker open or recitation heading to the TV: mic fully
         * closed so neither the picker nor the qari's voice is
         * taken as a command, and no guide speech over the TV
         * audio. Tap the button for the next command. */
        endConversationForRecitation(message);
        return;
      }
      await sayBounded(message, 6000);
      endConversationForRecitation(message);
      return;
    }

    const reciterResult = selectReciter(command);
    if (reciterResult) { consecutiveMisses = 0; return reciterResult; }

    if (/(گفتگوی زنده|گفت‌وگوی زنده|مکالمه|میکروفون)/.test(command)) {
      // Live talk like a phone call (Qasim, 2026-12-25): open the live
      // conversation and connect at once, so the blind listener just
      // speaks and hears the reply. No typing, no extra taps.
      const liveLaunch = document.getElementById("tqLiveLaunch");
      if (liveLaunch) {
        stopListening();
        liveLaunch.click();
        window.setTimeout(() => {
          document.getElementById("tqLiveConnect")?.click();
        }, 400);
        return;
      }
      return relistenAfterMiss();
    }
    if (/(راهنمای هوشمند)/.test(command)) {
      /* No panel to find by touch: the question is asked and
       * answered right here in the conversation. */
      await say(TEXT.askQuestion);
      if (guideOpen) startListening();
      return;
    }
    if (/(راهنمایی کن|راهنما را دوباره|کمک کن|چطور کار می کنی|چگونه کار می کنی)/.test(command)) {
      return runMenuCommand(2);
    }
    if (/(آیه بعدی|آیهٔ بعدی|بعدی)/.test(command) && !/(سوره)/.test(command)) {
      await sayBounded(TEXT.next, 4000);
      endConversationForRecitation(TEXT.recitationListeningClosed);
      clickPlayerButton("qvNext");
      return;
    }
    if (/(آیه قبلی|آیهٔ قبلی|قبلی|پیشین)/.test(command)) {
      await sayBounded(TEXT.previous, 4000);
      endConversationForRecitation(TEXT.recitationListeningClosed);
      clickPlayerButton("qvPrevious");
      return;
    }
    if (/(ترجمه)/.test(command) && /(پخش|بخوان|تلاوت|پلی)/.test(command)) {
      const surahWithTranslation = findSurah(command);
      if (surahWithTranslation) {
        await playSurahByVoice(surahWithTranslation, true);
        return;
      }
      if (/(سوره)/.test(command)) {
        /* A play command whose surah name was not recognized must
         * say so and listen again — never fall through to the AI
         * fallback or the translation message (2026-12-27). */
        setCommandDiagnostic("فرمان: سوره شناخته نشد");
        await say("نام سوره را نشناختم. لطفاً دوباره بگویید؛ مثلاً: سورهٔ آل عمران را با ترجمه پخش کن.");
        if (guideOpen) startListening();
        return;
      }
    }
    if (/(ترجمه)/.test(command)) {
      const { surah, ayah } = currentSurahAyah();
      if (Number.isFinite(surah) && window.TadabburTranslationVoice?.speakAyah) {
        window.TadabburTranslationVoice.enable();
        try {
          await window.TadabburTranslationVoice.speakAyah(surah, ayah);
          if (guideOpen) startListening();
          return;
        } catch (_) { /* fall through to the message below */ }
      }
      await say("ترجمهٔ دری این آیه هنوز آماده نیست. لطفاً اول یک سوره را پخش کنید.");
      if (guideOpen) startListening();
      return;
    }
    if (/(توقف|نگه دار|ایست)/.test(command)) {
      clickPlayerButton("qvPlayPause");
      await say(TEXT.paused);
      if (guideOpen) startListening();
      return;
    }
    if (/(ادامه|دوباره پخش|پخش کن|پخش کنید|پلی کن|پلی کنید|بخوان|تلاوت)/.test(command)) {
      const surah = findSurah(command);
      if (surah) {
        /* Mic fully closed during recitation so the qari's voice
         * cannot trigger commands; tap the button (or anywhere)
         * for the next command. */
        await playSurahByVoice(surah);
        return;
      }
      if (/(ادامه|دوباره)/.test(command)) {
        setCommandDiagnostic("فرمان: ادامه");
        await sayBounded(TEXT.resumed, 4000);
        endConversationForRecitation(TEXT.recitationListeningClosed);
        clickPlayerButton("qvPlayPause");
        return;
      }
      if (/(سوره)/.test(command)) {
        setCommandDiagnostic("فرمان: سوره شناخته نشد");
        await say("نام سوره را نشناختم. لطفاً دوباره بگویید؛ مثلاً: سورهٔ آل عمران را پخش کن.");
        if (guideOpen) startListening();
        return;
      }
    }
    const surah = findSurah(command);
    if (surah) {
      await playSurahByVoice(surah);
      return;
    }
    /* Anything else is a question or a sentence the guide must
     * answer, Siri-like — never a silent dead end. */
    return answerWithAi(String(rawText || "").trim());
  }

  function stopListening() {
    setListeningUI(false);
    if (recorder) {
      /* The guide is about to speak (say() calls stopListening): throw
       * the half-recorded command away instead of transcribing the
       * guide's own voice. */
      recorderCancelled = true;
      const current = recorder;
      recorder = null;
      if (recorderTimer) window.clearTimeout(recorderTimer);
      recorderTimer = null;
      try { current.stop(); } catch (_) {}
    }
    if (!recognition) return;
    const current = recognition;
    recognition = null;
    try { current.stop(); } catch (_) {}
  }

  const STT_ENDPOINT =
    "https://qwneuagotrskouuwikak.supabase.co/functions/v1/dari-stt";

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve(String(reader.result || "").split(",")[1] || "");
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /* Voice input without SpeechRecognition: record a short command
   * with MediaRecorder and let the dari-stt Supabase function (Gemini)
   * transcribe it, then run the exact same command routing. This is
   * what makes the switch work inside in-app browsers and installed
   * iOS PWAs, where SpeechRecognition is absent or refuses with
   * "service-not-allowed". If recording or the function is
   * unavailable, the listener hears clear Dari guidance to open the
   * app directly in Safari/Chrome instead of a bare "unsupported". */
  async function startRecorderFallback(options = {}) {
    if (recorder || recognition) return;
    if (
      sttUnavailable ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof window.MediaRecorder !== "function"
    ) {
      if (!options.silentFail) {
        setMicDiagnostic("NotSupportedError");
        return sayStatus(TEXT.openInSafari);
      }
      return;
    }
    stopSpeaking();
    if (!options.silentFail) setGuideStatus("میکروفون را باز می‌کنم…");
    let stream;
    try {
      /* Reuses the stream secured inside the switch tap; only a
       * direct listen-button tap reaches getUserMedia here, and
       * then still synchronously inside that tap. */
      stream = await requestMicrophone();
    } catch (error) {
      if (options.silentFail) {
        /* No tap yet (auto-start): not a real refusal. */
        closeGuideSilently();
        return;
      }
      micBlocked = true;
      setMicDiagnostic(error?.name || "Error", "میکروفون");
      return sayStatus(micErrorText(error));
    }
    micBlocked = false;
    if (!guideOpen && !options.silentFail) {
      stopMicStream();
      return;
    }
    /* The held stream may have ended while the guide spoke (Safari
     * ends tracks when the audio session changes). Recording an
     * ended stream throws InvalidStateError — ask for one more tap
     * instead, which re-acquires inside the gesture. */
    if (!stream.getTracks().some((track) => track.readyState === "live")) {
      stopMicStream();
      micBlocked = true;
      if (!options.silentFail) {
        setMicDiagnostic("InvalidStateError", "ضبط");
        return sayStatus(TEXT.micInvalidState);
      }
      return;
    }
    /* Clear cue for WHEN to speak (Karem, 2026-12-26: microphone
     * appeared but "does not hear my voice" — after the ~52s menu
     * nothing told him the listening window had opened, and speech
     * during the menu is discarded with tracks disabled). Spoken
     * cue first, then tracks are (re-)enabled and recording starts
     * immediately, so the window cannot be missed. */
    if (!options.silentFail && !options.noCue) {
      await say(TEXT.nowSpeak);
      if (!guideOpen) { stopMicStream(); return; }
    }
    /* Tracks stayed disabled while the guide spoke; keep them
     * disabled ~800ms after speech ends so the guide's own voice
     * tail is not recorded as a command. */
    await waitForEchoGap();
    if (!guideOpen && !options.silentFail) { stopMicStream(); return; }
    setAudioSessionForCapture();
    setMicTracksEnabled(true);
    /* Verify the track really came back: tracks stay disabled while
     * the guide speaks, and a track that is still disabled, muted
     * or ended records pure silence that looks exactly like the
     * listener saying nothing. Give a muted track a moment, then
     * re-acquire the stream once before recording silence. */
    let track = stream.getAudioTracks?.()[0] || stream.getTracks()[0];
    if (track && track.readyState === "live" && track.muted) {
      await delay(600);
      if (!guideOpen && !options.silentFail) { stopMicStream(); return; }
      setMicTracksEnabled(true);
      track = stream.getAudioTracks?.()[0] || stream.getTracks()[0];
    }
    if (!track || track.readyState !== "live" || track.muted) {
      setCaptureDiagnostic("ضبط · " + trackStateText(stream) + " · میکروفون دوباره");
      stopMicStream();
      try {
        stream = await requestMicrophone();
        setMicTracksEnabled(true);
        track = stream.getAudioTracks?.()[0] || stream.getTracks()[0];
      } catch (error) {
        micBlocked = true;
        setMicDiagnostic(error?.name || "Error", "میکروفون");
        if (!options.silentFail) return sayStatus(micErrorText(error));
        return;
      }
      if (!guideOpen && !options.silentFail) { stopMicStream(); return; }
    }
    setCaptureDiagnostic("ضبط · " + trackStateText(stream));
    const mimeType = [
      "audio/mp4",
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
    ].find((type) => {
      try { return MediaRecorder.isTypeSupported(type); } catch (_) { return false; }
    });
    let current;
    try {
      current = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
    } catch (error) {
      /* Unsupported mimeType on this Safari: retry with the
       * browser default before giving up. */
      try {
        current = new MediaRecorder(stream);
      } catch (_) {
        if (!options.silentFail) {
          setMicDiagnostic(error?.name || "Error", "ضبط");
          return sayStatus(micErrorText(error));
        }
        return;
      }
    }
    recorder = current;
    recorderStream = stream;
    recorderCancelled = false;
    const chunks = [];
    let recordStartedAt = 0;
    let peakRms = 0;
    const captureSummary = (blobSize, sttText) =>
      "ضبط · اوج: " + Math.min(100, Math.round(peakRms * 320)) + "%" +
      " · حجم: " + Math.round((blobSize || 0) / 1024) + "KB" +
      " · مدت: " + (recordStartedAt
        ? ((Date.now() - recordStartedAt) / 1000).toFixed(1) : "0") + "s" +
      " · " + trackStateText(stream) +
      (sttText ? " · STT: " + sttText : "");
    current.ondataavailable = (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    current.onstop = async () => {
      if (recorder === current) recorder = null;
      if (recorderTimer) window.clearTimeout(recorderTimer);
      recorderTimer = null;
      /* Keep the held stream alive for the next command while the
       * guide is open — re-asking would need a fresh tap. Tracks
       * stop when the guide closes (toggleGuide). */
      if (recorderStream === stream) recorderStream = null;
      if (!guideOpen) stopMicStream();
      else setMicTracksEnabled(false);
      setListeningUI(false);
      if (recorderCancelled) return;
      if (!chunks.length) {
        setCaptureDiagnostic(captureSummary(0, "بدون داده"));
        return handleSilence();
      }
      announce(TEXT.transcribing);
      setGuideStatus(TEXT.transcribing);
      try {
        const blob = new Blob(chunks, {
          type: current.mimeType || mimeType || "audio/mp4",
        });
        if (blob.size < 800) {
          setCaptureDiagnostic(captureSummary(blob.size, "فایل بسیار کوچک"));
          return handleSilence();
        }
        const audio = await blobToBase64(blob);
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 25000);
        let response;
        try {
          response = await fetch(STT_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio, mimeType: blob.type }),
            signal: controller.signal,
          });
        } finally {
          window.clearTimeout(timeout);
        }
        if (!response.ok) {
          const error = new Error("dari-stt " + response.status);
          error.name = "SttHttp" + response.status;
          throw error;
        }
        const data = await response.json().catch(() => null);
        const transcript = String(data?.text || "").trim();
        if (!transcript) {
          /* Speech-level sound reached the microphone but no words
           * came back: that is not silence — say so and listen
           * again instead of telling the listener nothing was
           * heard. True quiet keeps the silence path. */
          setCaptureDiagnostic(captureSummary(blob.size, "خالی"));
          if (peakRms > 0.02) {
            consecutiveSilences = 0;
            await say(TEXT.notUnderstood);
            if (guideOpen) startListening({ noCue: true });
            return;
          }
          return handleSilence();
        }
        setCaptureDiagnostic(captureSummary(blob.size, "متن"));
        consecutiveSilences = 0;
        setHeardDiagnostic("شنیدم: " + transcript);
        noSpeechRestarts = 0;
        networkRestarts = 0;
        return handleCommand(transcript);
      } catch (error) {
        /* The voice was captured; transcription failed (network,
         * quota, CORS). Never report that as silence and never
         * disable the recorder for the rest of the session: name
         * the error in the diagnostic, say it honestly in Dari,
         * and listen once more. */
        setCaptureDiagnostic(
          captureSummary(chunks.reduce((sum, c) => sum + c.size, 0),
            "خطا " + (error?.name || "Error")));
        setMicDiagnostic(error?.name || "Error", "STT");
        if (!guideOpen) return;
        await say(TEXT.sttFailed);
        if (guideOpen) startListening({ noCue: true });
      }
    };
    announce(TEXT.recording);
    setGuideStatus(TEXT.recording);
    setMicDiagnostic("");
    try {
      if (current.state !== "inactive") {
        throw Object.assign(new Error("recorder already started"), {
          name: "InvalidStateError",
        });
      }
      recordStartedAt = Date.now();
      current.start(1000);
    } catch (error) {
      recorder = null;
      micBlocked = true;
      if (!options.silentFail) {
        setMicDiagnostic(error?.name || "Error", "ضبط");
        return sayStatus(micErrorText(error));
      }
      return;
    }
    setListeningUI(true);
    /* 15-second command window, ending early only after speech was
     * actually heard, at least 5 seconds have passed, and ~1.8s of
     * quiet followed — never silence-stop before speech, so a slow
     * start cannot cut the command off. An analyser also drives
     * the visible level bar/pulse and records the peak level for
     * the diagnostic. Analyser failure leaves the fixed window. */
    let levelTimer = null;
    let levelSource = null;
    const stopRecorder = () => {
      if (levelTimer) window.clearInterval(levelTimer);
      try { levelSource?.disconnect?.(); } catch (_) {}
      if (recorder === current && current.state !== "inactive") {
        try { current.stop(); } catch (_) {}
      }
    };
    try {
      primeLevelContext();
      if (levelContext) {
        const analyser = levelContext.createAnalyser();
        analyser.fftSize = 512;
        levelSource = levelContext.createMediaStreamSource(stream);
        levelSource.connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        const startedAt = Date.now();
        let heardSpeech = false;
        let lastLoudAt = 0;
        levelTimer = window.setInterval(() => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) { const d = (v - 128) / 128; sum += d * d; }
          const rms = Math.sqrt(sum / data.length);
          const bar = document.getElementById("tadabburDariGuideLevelBar");
          if (bar) bar.style.width = Math.min(100, Math.round(rms * 320)) + "%";
          if (rms > peakRms) peakRms = rms;
          if (rms > 0.02) { heardSpeech = true; lastLoudAt = Date.now(); }
          if (heardSpeech && Date.now() - lastLoudAt > 1800 &&
              Date.now() - startedAt > 5000) stopRecorder();
        }, 120);
      }
    } catch (_) { /* level meter is best-effort only */ }
    recorderTimer = window.setTimeout(stopRecorder, 15000);
  }

  /* Open the microphone. Recognition itself is single-shot, but the
   * guide re-opens it after every command and after silence, so a
   * blind listener keeps controlling the app by voice alone. Restarts
   * are delayed and capped: a tight restart loop would beep again and
   * again on Android (a "dat dat dat" of its own). */
  function startListening(options = {}) {
    /* Never listen over recitation: after handoff the microphone
     * opens only from an explicit tap that reopens the guide
     * (toggleGuide clears recitationHandedOff). */
    if (recitationHandedOff && !guideOpen) return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    // On iPhone the built-in recognition often opens but hears nothing
    // (Qasim, 2026-12-25, in-app browser: «گفتم نمی‌شنود»). Record and
    // transcribe in the cloud instead; that path is deployed and works.
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent || "");
    if (!SpeechRecognition || (isIOS && typeof window.MediaRecorder === "function")) {
      return startRecorderFallback(options);
    }
    if (recognition || recorder) return; // already listening
    stopSpeaking();
    const current = new SpeechRecognition();
    recognition = current;
    // Dari recognition is not offered by browsers yet; fa-IR understands
    // Dari speech best among the available options.
    current.lang = "fa-IR";
    current.interimResults = false;
    current.maxAlternatives = 1;
    current.continuous = false;
    /* Honest status: «گوش می‌کنم» only once recognition really
     * started (onstart); before that the mic may still be refused. */
    setGuideStatus("میکروفون را باز می‌کنم…");
    current.onstart = () => {
      setCaptureDiagnostic("شناخت · گوش می‌کنم");
      micBlocked = false;
      setMicDiagnostic("");
      announce(TEXT.recording);
      setGuideStatus(TEXT.recording);
      setListeningUI(true);
    };
    current.onresult = (event) => {
      if (recognition === current) recognition = null;
      noSpeechRestarts = 0;
      networkRestarts = 0;
      const transcript = event.results[0][0].transcript;
      setCaptureDiagnostic("شناخت · متن");
      setListeningUI(false);
      setHeardDiagnostic("شنیدم: " + transcript);
      handleCommand(transcript);
    };
    current.onerror = (event) => {
      setCaptureDiagnostic("شناخت · خطا " + (event.error || "Error"));
      if (recognition === current) recognition = null;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        if (options.silentFail && event.error === "not-allowed") {
          /* Auto-start on page load was refused (no tap yet): close
           * quietly and fall back to tap-anywhere activation, and
           * do not mark the microphone blocked.
           * "service-not-allowed" (in-app browser / installed PWA)
           * falls through to the recorder fallback below instead. */
          closeGuideSilently();
          return;
        }
        setMicDiagnostic(event.error);
        /* "service-not-allowed" is what in-app WKWebView browsers and
         * installed iOS PWAs answer even though the constructor
         * exists; "not-allowed" can be a refused permission. Either
         * way, try recording + cloud transcription before giving up. */
        if (!options.fromRecorder) {
          startRecorderFallback({ ...options, fromRecognition: true });
        } else if (event.error === "service-not-allowed") {
          micBlocked = true;
          sayStatus(TEXT.openInSafari);
        } else {
          micBlocked = true;
          sayStatus(TEXT.micDenied);
        }
        return;
      }
      if (!guideOpen) return;
      setListeningUI(false);
      if (event.error === "no-speech") {
        /* Silence is answered by voice; two in a row close the
         * conversation cleanly (see handleSilence). */
        handleSilence();
        return;
      }
      if (event.error === "network" && networkRestarts < 2) {
        networkRestarts += 1;
        window.setTimeout(() => {
          if (guideOpen && !recognition) startListening({ noCue: true });
        }, 2500);
        return;
      }
      if (event.error === "aborted") return; // we stopped it ourselves
      /* Any other failure still gets a spoken Dari answer. */
      sayStatus(TEXT.openInSafari);
    };
    current.onend = () => {
      if (recognition === current) recognition = null;
    };
    let recognitionStarted = false;
    const begin = async () => {
      if (recognition !== current || recognitionStarted) return;
      recognitionStarted = true;
      if (!options.immediate) await waitForEchoGap();
      if (recognition !== current || !guideOpen) return;
      setAudioSessionForCapture();
      try {
        current.start();
      } catch (error) {
        if (recognition === current) recognition = null;
        setMicDiagnostic(error?.name || "Error", "شناخت");
        if (!options.fromRecorder) {
          startRecorderFallback({ ...options, fromRecognition: true });
        } else {
          micBlocked = true;
          sayStatus(TEXT.micDenied);
        }
      }
    };
    if (options.immediate || options.noCue || options.silentFail) {
      /* Straight from a tap: start inside the gesture, no delay. */
      begin();
    } else {
      /* Spoken «حالا فرمان را بگویید» cue, then open recognition
       * after the echo gap. */
      say(TEXT.nowSpeak).then(() => begin());
      return;
    }
  }

  /* The on-screen listen button keeps its tap-to-start / tap-to-stop
   * behaviour for sighted helpers. */
  function listen() {
    primeLevelContext();
    if (guideOpen && !recorder && !recognition) startRecitationKeepAlive();
    window.TadabburTranslationVoice?.prime?.();
    if (recorder) {
      /* Second tap: finish the command now and transcribe it. */
      const current = recorder;
      try { current.stop(); } catch (_) {}
      return;
    }
    if (recognition) {
      stopListening();
      return;
    }
    sttUnavailable = false; // a manual tap retries every voice path
    startListening({ immediate: true });
  }

  /* ---------- large Dari guide button + panel ---------- */

  const style = document.createElement("style");
  style.textContent = `
  /* One voice switch only: the separate AI and live-chat launchers are
   * hidden; their panels stay in the page and the AI guide opens by
   * saying «راهنمای هوشمند» to this switch. */
  #tadabburAiLauncher,#tqLiveLaunch{display:none!important}
  /* Design ported from Karem's approved sample (2026-12-25): dark green
   * home section, one huge circular green switch with a gold ring,
   * status line, current surah/reciter line, and the five commands as
   * wide rows with bright green number circles. Everything is in normal
   * page flow on the home page — no fixed overlay covering content. */
  /* Compact beautiful button (Karem, 2026-12-26: the voice system
   * took almost a whole page — one beautiful button in one part of
   * the home page instead). One circular green/gold button beside
   * title + one-line status; the five commands live collapsed
   * behind a small toggle for sighted users. */
  #tadabburDariGuideHome{direction:rtl;box-sizing:border-box;margin:14px auto;padding:14px 16px;max-width:680px;color:#f4f7f2;font-family:system-ui,sans-serif;background:radial-gradient(120% 120% at 85% 0%,#0d3524 0%,#06231a 60%,#04170f 100%);border:1px solid #1d4a34;border-radius:22px}
  #tadabburDariGuideHome *{box-sizing:border-box}
  #tadabburDariGuideHome .tq-guide-row{display:flex;align-items:center;gap:16px}
  #tadabburDariGuideButton{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:136px;height:136px;border:4px solid #e3b959;border-radius:50%;background:radial-gradient(circle at 50% 32%,#159a63 0%,#0b6b43 52%,#06452c 100%);color:#fff;padding:12px;box-shadow:0 10px 30px #000a,0 0 0 5px #e3b95922,0 0 28px #159a6355,inset 0 2px 0 #ffffff33;cursor:pointer;text-align:center;font-family:inherit}
  #tadabburDariGuideButton:active{transform:scale(.985)}
  /* OFF at load: visibly dimmer until a real tap turns it on. */
  #tadabburDariGuideButton.tq-off{filter:saturate(.45) brightness(.72);box-shadow:0 6px 18px #0008}
  #tadabburDariGuideButton.tq-on{filter:none}
  #tadabburDariGuideButton.tq-listening{animation:tqPulse 1.1s ease-in-out infinite}
  @keyframes tqPulse{0%,100%{box-shadow:0 10px 30px #000a,0 0 0 5px #e3b95933,0 0 18px #2fbf7188}50%{box-shadow:0 10px 30px #000a,0 0 0 14px #2fbf7144,0 0 44px #2fbf71cc}}
  #tadabburDariGuideButton .tq-guide-mic{width:34px;height:34px;flex:none}
  #tadabburDariGuideButton .tq-guide-switch-main{font-size:16px;font-weight:800;line-height:1.4}
  #tadabburDariGuideButton .tq-guide-switch-sub{display:none}
  #tadabburDariGuideButton:focus-visible,#tadabburDariGuidePanel button:focus-visible,#tadabburDariGuideToggle:focus-visible{outline:3px solid #f1d48f;outline-offset:3px}
  #tadabburDariGuideHome .tq-guide-side{flex:1;min-width:0;text-align:right}
  #tadabburDariGuideHome h2{margin:0;font-size:22px;line-height:1.3;color:#fff;font-weight:800}
  #tadabburDariGuideHome .tq-guide-subtitle{margin:2px 0 6px;font-size:14px;color:#cfe3d4}
  #tadabburDariGuideStatus{margin:4px 0;font-size:16px;font-weight:800;line-height:1.6;color:#fff}
  #tadabburDariGuideHeard{margin:2px 0;font-size:14px;color:#f1d48f;min-height:20px}
  #tadabburDariGuideLevel{height:6px;border-radius:99px;background:#1d4a34;overflow:hidden;margin:6px 0}
  #tadabburDariGuideLevelBar{display:block;height:100%;width:0;background:#2fbf71;border-radius:99px;transition:width .12s linear}
  #tadabburDariGuideNow{margin:4px 0;font-size:14px;color:#e7f3ea}
  #tadabburDariGuideProgress{height:5px;border-radius:99px;background:#1d4a34;overflow:hidden;margin:4px 0}
  #tadabburDariGuideProgress i{display:block;height:100%;width:0;background:#2fbf71;border-radius:99px;transition:width .4s linear}
  #tadabburDariGuideToggle{margin-top:6px;border:1px solid #2a5c40;border-radius:99px;padding:6px 14px;background:#0e3a28;color:#cfe3d4;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit}
  #tadabburDariGuidePanel{display:none;flex-direction:column;gap:8px;padding:12px 0 4px;text-align:right}
  #tadabburDariGuidePanel.commands-open{display:flex}
  #tadabburDariGuidePanel h3{display:none}
  #tadabburDariGuidePanel .tq-guide-explain{margin:0 0 2px;font-size:14px;line-height:1.8;color:#d7e8db}
  #tadabburDariGuidePanel button{display:flex;align-items:center;gap:12px;width:100%;border:1px solid #2a5c40;border-radius:16px;padding:10px 14px;background:linear-gradient(180deg,#0e3a28,#082a1d);color:#fff;font-size:16px;font-weight:700;cursor:pointer;min-height:52px;text-align:right;font-family:inherit}
  #tadabburDariGuidePanel button .tq-guide-num{flex:none;width:38px;height:38px;border-radius:50%;background:#2fbf71;color:#04240f;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800}
  @media(max-width:600px){#tadabburDariGuideHome{padding:12px}#tadabburDariGuideButton{width:122px;height:122px}#tadabburDariGuideHome h2{font-size:19px}}
  #tadabburDariGuideVoicePath{display:inline-block;margin:2px 0 0 10px;font-size:12px;color:#9fd8b4}
  #tadabburDariGuideMicError{display:inline-block;margin:2px 0;font-size:12px;color:#f1d48f;direction:ltr}
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "tadabburDariGuideButton";
  button.type = "button";
  button.lang = "fa-AF";
  button.innerHTML =
    '<svg class="tq-guide-mic" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="#fff"/>' +
    '<path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>' +
    '<span class="tq-guide-switch-main">فرمان صوتی</span>' +
    '<span class="tq-guide-switch-sub">بعد از یک لمس، همه‌چیز با صدا انجام می‌شود</span>';
  button.classList.add("tq-off");
  button.setAttribute("aria-label", TEXT.buttonLabel);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-pressed", "false");

  const panel = document.createElement("section");
  panel.id = "tadabburDariGuidePanel";
  panel.lang = "fa-AF";
  panel.dir = "rtl";
  panel.setAttribute("aria-label", TEXT.panelLabel);
  panel.innerHTML =
    "<h3>رهنمای صوتی</h3>" +
    '<p class="tq-guide-explain">این پنج فرمان را رهنما با شماره و یکی‌یکی می‌خواند. ' +
    "کافی است شماره یا خود فرمان را با صدای بلند بگویید؛ لازم نیست صفحه را ببینید.</p>" +
    '<button type="button" id="tadabburDariGuideListen"></button>' +
    '<button type="button" id="tadabburDariGuideHelp"></button>' +
    '<button type="button" id="tadabburDariGuideSurahs"></button>' +
    '<button type="button" id="tadabburDariGuideStop"></button>' +
    '<button type="button" id="tadabburDariGuideClose"></button>';

  /* Home-page section in normal flow (never a fixed overlay): title,
   * subtitle, the circular switch, status, current surah/reciter, and
   * the five numbered command rows — Karem's approved sample design. */
  const homeSection = document.createElement("section");
  homeSection.id = "tadabburDariGuideHome";
  homeSection.lang = "fa-AF";
  homeSection.dir = "rtl";
  homeSection.setAttribute("aria-label", TEXT.panelLabel);
  homeSection.innerHTML =
    '<div class="tq-guide-row"><div class="tq-guide-side">' +
    "<h2>رهنمای صوتی تدبر القرآن</h2>" +
    '<p class="tq-guide-subtitle">دکمه را لمس کنید؛ بعد همه‌چیز با صدا انجام می‌شود.</p>' +
    "</div></div>";
  const statusLine = document.createElement("p");
  statusLine.id = "tadabburDariGuideStatus";
  statusLine.textContent =
    "برای شروع، دکمهٔ سبز را لمس کنید.";
  /* Persistent diagnostic: which voice spoke last. Separate element
   * under the status line — the old version appended it to the
   * status text, which setGuideStatus("گوش می‌کنم…") then overwrote,
   * so Karem never saw it in his screenshots. */
  const voicePathLine = document.createElement("p");
  voicePathLine.id = "tadabburDariGuideVoicePath";
  voicePathLine.textContent = "صدا: —";
  const micErrorLine = document.createElement("p");
  micErrorLine.id = "tadabburDariGuideMicError";
  micErrorLine.textContent = "";
  const nowLine = document.createElement("p");
  nowLine.id = "tadabburDariGuideNow";
  nowLine.hidden = true;
  const progress = document.createElement("div");
  progress.id = "tadabburDariGuideProgress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<i></i>";
  progress.hidden = true;
  const heardLine = document.createElement("p");
  heardLine.id = "tadabburDariGuideHeard";
  const level = document.createElement("div");
  level.id = "tadabburDariGuideLevel";
  level.setAttribute("aria-hidden", "true");
  level.innerHTML = '<i id="tadabburDariGuideLevelBar"></i>';
  const commandsToggle = document.createElement("button");
  commandsToggle.id = "tadabburDariGuideToggle";
  commandsToggle.type = "button";
  commandsToggle.lang = "fa-AF";
  commandsToggle.textContent = "پنج فرمان";
  commandsToggle.setAttribute("aria-expanded", "false");
  commandsToggle.setAttribute("aria-controls", "tadabburDariGuidePanel");
  commandsToggle.addEventListener("click", () => {
    const open = panel.classList.toggle("commands-open");
    commandsToggle.setAttribute("aria-expanded", String(open));
  });
  const side = homeSection.querySelector(".tq-guide-side");
  homeSection.querySelector(".tq-guide-row").prepend(button);
  side.append(statusLine, heardLine, level, nowLine, progress,
    voicePathLine, micErrorLine, commandsToggle);
  homeSection.append(panel);
  const homePage = document.getElementById("home");
  /* Below the home cover/hero image (Karem, 2026-12-25), not at the
   * very top of #home. */
  const hero = homePage?.querySelector(".home-welcome");
  if (hero) hero.after(homeSection);
  else if (homePage) homePage.prepend(homeSection);
  else document.body.append(homeSection);

  function setGuideStatus(text) {
    const el = document.getElementById("tadabburDariGuideStatus");
    if (el && text) el.textContent = text;
  }

  /* Current surah + reciter line, read from the app's own state
   * (#surah select, #quranReciter select / saved choice). Hidden when
   * the surah list is not ready yet — never faked. */
  const DARI_ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه",
    "ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"];
  const DARI_TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
  function dariNumber(n) {
    if (n === 100) return "صد";
    if (n > 100) return "صد و " + dariNumber(n - 100);
    if (n < 20) return DARI_ONES[n];
    const rest = n % 10;
    return DARI_TENS[Math.floor(n / 10)] + (rest ? " و " + DARI_ONES[rest] : "");
  }
  function updateNowLine() {
    const select = document.getElementById("surah");
    const value = select ? Number(select.value) : NaN;
    if (!Number.isFinite(value) || value < 1 || value > 114) {
      nowLine.hidden = true;
      progress.hidden = true;
      return;
    }
    const row = surahOptions().find((item) => item.value === value);
    const name = row ? row.arabicName.replace(/^سورة\s*/, "") : "";
    let edition = document.getElementById("quranReciter")?.value || "";
    if (!edition) {
      try { edition = localStorage.getItem("selectedReciter") || ""; } catch (_) {}
    }
    const reciter = RECITERS.find((item) => item.edition === edition);
    nowLine.textContent =
      "سورهٔ " + name + " (" + dariNumber(value) + ")" +
      (reciter ? " · قاری: " + reciter.name.replace(/^استاد /, "") : "");
    nowLine.hidden = false;
    const audio = document.getElementById("qvAudio");
    const bar = progress.querySelector("i");
    if (audio && bar && Number.isFinite(audio.duration) && audio.duration > 0) {
      progress.hidden = false;
      bar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
    } else {
      progress.hidden = true;
    }
  }
  updateNowLine();
  window.setInterval(updateNowLine, 3000);
  document.addEventListener("change", (event) => {
    if (event.target && (event.target.id === "surah" || event.target.id === "quranReciter")) {
      updateNowLine();
    }
  });
  const $ = (id) => document.getElementById(id);
  const setButton = (id, text, label, number) => {
    const el = $(id);
    el.innerHTML =
      '<span class="tq-guide-num" aria-hidden="true">' + number + "</span><span></span>";
    el.lastChild.textContent = text;
    el.setAttribute("aria-label", label);
    el.lang = "fa-AF";
    return el;
  };
  setButton("tadabburDariGuideListen", MENU[0].label, TEXT.listenLabel, 1)
    .addEventListener("click", listen);
  setButton("tadabburDariGuideHelp", MENU[1].label, TEXT.helpLabel, 2)
    .addEventListener("click", () => runMenuCommand(2));
  setButton("tadabburDariGuideSurahs", MENU[2].label, TEXT.surahsLabel, 3)
    .addEventListener("click", () => runMenuCommand(3));
  setButton("tadabburDariGuideStop", MENU[3].label, TEXT.stopLabel, 4)
    .addEventListener("click", () => runMenuCommand(4));
  setButton("tadabburDariGuideClose", MENU[4].label, TEXT.close, 5)
    .addEventListener("click", () => toggleGuide(false));

  async function toggleGuide(open, options = {}) {
    guideOpen = open;
    panel.classList.toggle("open", open);
    setGuideStatus(
      open
        ? "میکروفون را باز می‌کنم…"
        : "برای شروع، دکمهٔ سبز را لمس کنید."
    );
    updateSwitchUI(open);
    if (open) {
      recitationHandedOff = false;
      /* FIRST, synchronously inside the tap: the silent keep-alive
       * loop on #audio. Then the capture session + microphone,
       * then the TTS prime on its own element. The loop is never
       * paused during the conversation, so the later continuous-
       * surah src swap is a continuation iOS accepts. */
      startRecitationKeepAlive();
      primeLevelContext();
      setAudioSessionForCapture();
      /* Secure the microphone NOW, synchronously inside this tap
       * and before any speech: iOS Safari refuses getUserMedia
       * after the welcome/menu has played, even with the site
       * permission set to Allow. The stream is held (tracks
       * disabled while the guide speaks) and reused for the first
       * recorded command, so no second request is needed. */
      const micPromise = requestMicrophone();
      micPromise.catch(() => {});
      window.TadabburTranslationVoice?.prime?.();
      tapAnywhereArmed = false;
      let returningUser = false;
      try {
        returningUser =
          localStorage.getItem("tadabbur-voice-menu-heard") === "true" ||
          localStorage.getItem("tadabbur-voice-activated") === "true";
        localStorage.setItem("tadabbur-voice-activated", "true");
      } catch (_) {}
      window.TadabburTranslationVoice?.enable?.();
      /* No auto-focus here: focusing a button makes a screen reader
       * announce it over the welcome voice, which sounds like stutter. */
      setGuideStatus("میکروفون را باز می‌کنم…");
      try {
        await micPromise;
      } catch (error) {
        if (error?.name !== "NotSupportedError" ||
            !(window.SpeechRecognition || window.webkitSpeechRecognition)) {
          micBlocked = true;
          setMicDiagnostic(error?.name || "Error", "میکروفون");
          await sayStatus(micErrorText(error));
          return;
        }
      }
      if (!guideOpen) { stopMicStream(); return; }
      /* Siri-like (Karem, 2026-12-26): a normal tap answers at once
       * with the short bundled «بله، بفرمایید…» clip and listens —
       * no 52-second menu. The welcome + five commands play only
       * the first time ever, or when asked («رهنما» / «پنج فرمان»
       * / command two). Existing users who already activated voice
       * count as returning, so Karem hears no menu either. */
      if (!returningUser) {
        try {
          localStorage.setItem("tadabbur-voice-menu-heard", "true");
        } catch (_) {}
        if (guideOpen && (await speakMenu([TEXT.welcome]))) startListening();
      } else {
        await say(TEXT.awake);
        if (guideOpen) startListening({ noCue: true });
      }
    } else {
      cancelMenu();
      stopListening();
      stopMicStream();
      stopRecitationKeepAlive();
      stopSpeaking();
      announce(TEXT.closed);
      /* Closed by voice: the next tap anywhere re-opens voice mode,
       * so a blind listener never has to find the switch. Closed by
       * tapping the switch/close button: normal taps work again. */
      tapAnywhereArmed = options.byVoice === true;
    }
  }
  button.addEventListener("click", () => {
    /* After a microphone refusal, one tap on the switch retries the
     * microphone inside the tap gesture (browsers only re-ask for
     * permission from a user gesture) instead of closing the guide. */
    if (guideOpen && micBlocked && !recognition && !recorder) {
      listen();
      return;
    }
    toggleGuide(!guideOpen);
  });

  /* Tap anywhere to start voice mode. A blind listener cannot locate
   * the switch, so the very first tap on the page — anywhere — opens
   * the voice guide instead of doing whatever was under the finger.
   * Only that first activation tap is taken; afterwards (and whenever
   * the guide was closed by touch) every control works normally.
   * Text fields are never hijacked. While the guide is open, tapping
   * a non-interactive area re-opens the microphone (for example to
   * stop a recitation by voice). */
  const INTERACTIVE =
    "button,a,input,select,textarea,label,[role='button'],audio,video," +
    "#tadabburDariGuidePanel,#tadabburDariGuideButton";
  document.addEventListener(
    "click",
    (event) => {
      /* Synthetic clicks (the app navigating itself, e.g. the
       * reader button after a voice play command) are not the
       * listener tapping: they must never reopen the guide. */
      if (!event.isTrusted) return;
      const target = event.target;
      if (!target || typeof target.closest !== "function") return;
      if (target.closest("input,select,textarea")) return;
      if (!guideOpen && tapAnywhereArmed) {
        // Never hijack a real control (Qasim, 2026-12-26: tapping the
        // top menu switches started Quran sound instead of opening
        // that page). Tap-anywhere is only for empty areas; buttons
        // and links always do their own job.
        if (target.closest(INTERACTIVE)) return;
        event.preventDefault();
        event.stopPropagation();
        toggleGuide(true);
        return;
      }
      if (guideOpen && !recognition && !recorder && !target.closest(INTERACTIVE)) {
        startListening({ immediate: true });
      }
    },
    true
  );

  /* NO auto-start on page load (Karem, 2026-12-26: «همین که اپ را
   * باز می‌کنی سویچ روشن است، باید کس بالای آن فشار دهد بعد کار را
   * شروع کند؛ دوم که باز کار نمی‌کند»). The old tryAutoStartListening
   * set guideOpen=true ~900ms after load for returning users with
   * granted mic permission, lit the switch, and listened WITHOUT
   * the tap-started keep-alive — so (a) the listener's first real
   * tap toggled that phantom session OFF instead of starting, and
   * (b) a surah command from the auto session swapped src on a
   * stopped #audio and iOS refused it (NotAllowedError), which is
   * why PR #52's continuous file still failed while PR #50's
   * tap-started swap had worked. The switch now stays OFF at load;
   * one tap anywhere (tapAnywhereArmed starts true) or on the
   * switch starts everything inside that gesture. */

  /* Dari names for the AI guide controls, so screen readers speak Dari. */
  function labelAssistantControls() {
    const launcher = document.getElementById("tadabburAiLauncher");
    if (launcher) {
      launcher.setAttribute("aria-label", "راهنمای هوشمند قرآن را باز کنید");
      launcher.lang = "fa-AF";
    }
    const panelEl = document.getElementById("tadabburAiPanel");
    if (panelEl) panelEl.setAttribute("aria-label", "راهنمای هوشمند قرآن");
    const audio = document.getElementById("tadabburAiAudio");
    if (audio) audio.setAttribute("aria-label", "صدای دری راهنمای هوشمند را فعال کنید");
    const close = document.getElementById("tadabburAiClose");
    if (close) close.setAttribute("aria-label", "راهنمای هوشمند را ببندید");
    const lang = document.getElementById("tadabburAiLang");
    if (lang) lang.setAttribute("aria-label", "زبان راهنمای هوشمند");
    const input = document.getElementById("tadabburAiInput");
    if (input) input.setAttribute("aria-label", "پرسش خود را بنویسید");
  }
  labelAssistantControls();
  window.setTimeout(labelAssistantControls, 1000);

  /* Diagnostic line: which voice actually spoke (cloud vs phone), so
   * Karem's phone test report tells us the path without guessing. */
  document.addEventListener("tadabbur:voice-path", (event) => {
    const path = event.detail?.path;
    const el = document.getElementById("tadabburDariGuideVoicePath");
    if (!el || !path) return;
    el.textContent =
      path === "bundled" ? "صدا: ذخیره‌شده" :
      path === "cloud" ? "صدا: ابری" : "صدا: تلفن";
  });

  /* Prewarm the fixed spoken texts (welcome+menu as the exact merged
   * block speakMenu sends, plus common short answers) so they are in
   * the persistent audio cache before the first tap and cost no
   * per-minute cloud quota at tap time. */
  window.setTimeout(() => {
    const menuBlock = [
      TEXT.welcome,
      TEXT.menuIntro,
      ...MENU.map((item) => item.word + ". " + item.label + "."),
    ].join(" ");
    window.TadabburTranslationVoice?.prewarm?.([
      menuBlock,
      TEXT.awake,
      TEXT.listening,
      TEXT.nowSpeak,
      TEXT.notUnderstood,
    ]);
  }, 2500);

  window.TadabburDariGuide = {
    open: () => toggleGuide(true),
    close: () => toggleGuide(false),
    say,
    listen,
    speakMenu,
    handleCommand,
  };
})();
