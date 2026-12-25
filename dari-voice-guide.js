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
    playing: (name) => "چشم، سورهٔ " + name + " را پخش می‌کنم. بعد از هر آیه، ترجمهٔ دری آن را می‌شنوید.",
    paused: "تلاوت توقف داده شد. برای ادامه بگویید: ادامه بده.",
    resumed: "تلاوت ادامه پیدا کرد.",
    next: "آیهٔ بعدی.",
    previous: "آیهٔ قبلی.",
    stopped: "صدای راهنما توقف داده شد.",
    noSurahList: "فهرست سوره‌ها هنوز آماده نیست. لطفاً چند لحظه بعد دوباره کوشش کنید.",
    surahIntro: "نام سوره‌ها را می‌خوانم. هر وقت سورهٔ دلخواه خود را شنیدید، بگویید همان سوره را پخش کن.",
    menuIntro:
      "پنج فرمان دارید. شمارهٔ فرمان یا نام آن را بگویید. " +
      "برای انتخاب قاری هم نام قاری را بگویید: العفاسی، عبدالباسط، یا الحصری.",
    reciterSelected: (name) =>
      "قاری " + name + " انتخاب شد. حالا نام سوره را بگویید تا تلاوت شروع شود.",
    reciterMissing:
      "بخش قاریان هنوز آماده نیست. لطفاً چند لحظه بعد دوباره نام قاری را بگویید.",
    closed: "راهنما بسته شد.",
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

  const normalize = (value) =>
    String(value || "")
      .normalize("NFKD")
      .replace(/[ً-ٰٟـ]/g, "")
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

  async function say(text) {
    announce(text);
    if (window.TadabburTranslationVoice?.speakText) {
      return window.TadabburTranslationVoice.speakText(text);
    }
    return false;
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
  async function speakMenu() {
    const generation = ++menuGeneration;
    const alive = () => guideOpen && generation === menuGeneration;
    await say(TEXT.menuIntro);
    for (const item of MENU) {
      if (!alive()) return false;
      await say(item.word + ". " + item.label + ".");
      await delay(500);
    }
    return alive();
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

  function findSurah(commandText) {
    let best = null;
    for (const row of surahOptions()) {
      /* Labels look like «سورة البقرة», but people say «سورهٔ بقره»: also
       * match without the leading سوره and without the article ال. */
      const names = [normalize(row.arabicName), normalize(row.englishName)]
        .flatMap((name) => {
          const bare = name.replace(/^سور[هة] /, "");
          return [name, bare, bare.replace(/(^| )ال/g, "$1")];
        })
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
    await say(TEXT.surahIntro);
    // Read in small groups so the listener can interrupt at any time
    // (a new command or the stop button cancels the current speech).
    // No spoken numbers: the voice shouted "one, two, three" (Qasim, 2026-12-24).
    for (let i = 0; i < rows.length; i += 5) {
      const chunk = rows
        .slice(i, i + 5)
        .map((row) => "سورهٔ " + row.arabicName)
        .join("، ");
      const finished = await say(chunk + ".");
      if (!finished) return; // interrupted
    }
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
    if (number === 1) {
      await say(TEXT.listening);
      if (guideOpen) startListening();
      return;
    }
    if (number === 2) {
      await say(TEXT.helpScript);
      if (guideOpen && (await speakMenu())) startListening();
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
      announce(TEXT.stopped);
      return;
    }
    if (number === 5) {
      return toggleGuide(false);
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

  async function handleCommand(rawText) {
    const command = normalize(rawText);
    if (!command) {
      await say(TEXT.notUnderstood);
      if (guideOpen) startListening();
      return;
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

    const reciterResult = selectReciter(command);
    if (reciterResult) return reciterResult;

    if (/(راهنمای هوشمند|گفتگوی زنده|گفت‌وگوی زنده)/.test(command)) {
      const launcher = document.getElementById("tadabburAiLauncher");
      if (launcher) {
        launcher.click();
        return say("راهنمای هوشمند قرآن باز شد. پرسش خود را بگویید یا بنویسید.");
      }
      await say(TEXT.notUnderstood);
      if (guideOpen) startListening();
      return;
    }
    if (/(راهنمایی|کمک|چطور|چگونه)/.test(command)) {
      return runMenuCommand(2);
    }
    if (/(آیه بعدی|آیهٔ بعدی|بعدی)/.test(command) && !/(سوره)/.test(command)) {
      clickPlayerButton("qvNext");
      await say(TEXT.next);
      if (guideOpen) startListening();
      return;
    }
    if (/(آیه قبلی|آیهٔ قبلی|قبلی|پیشین)/.test(command)) {
      clickPlayerButton("qvPrevious");
      await say(TEXT.previous);
      if (guideOpen) startListening();
      return;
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
    if (/(ادامه|دوباره پخش|پخش کن|بخوان|تلاوت)/.test(command)) {
      const surah = findSurah(command);
      if (surah) {
        await say(TEXT.playing(surah.arabicName));
        window.dispatchEvent(
          new CustomEvent("tadabbur:play-surah", { detail: { surah: surah.value } })
        );
        return;
      }
      if (/(ادامه|دوباره)/.test(command)) {
        clickPlayerButton("qvPlayPause");
        return say(TEXT.resumed);
      }
    }
    const surah = findSurah(command);
    if (surah) {
      await say(TEXT.playing(surah.arabicName));
      window.dispatchEvent(
        new CustomEvent("tadabbur:play-surah", { detail: { surah: surah.value } })
      );
      return;
    }
    await say(TEXT.notUnderstood);
    if (guideOpen) startListening();
  }

  function stopListening() {
    if (!recognition) return;
    const current = recognition;
    recognition = null;
    try { current.stop(); } catch (_) {}
  }

  /* Open the microphone once. Recognition is single-shot: after each
   * command handleCommand decides whether to listen again, so the guide
   * never traps the listener in a listening loop. */
  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return say(TEXT.unsupported);
    if (recognition) return; // already listening
    stopSpeaking();
    const current = new SpeechRecognition();
    recognition = current;
    // Dari recognition is not offered by browsers yet; fa-IR understands
    // Dari speech best among the available options.
    current.lang = "fa-IR";
    current.interimResults = false;
    current.maxAlternatives = 1;
    current.continuous = false;
    announce(TEXT.listening);
    current.onresult = (event) => {
      if (recognition === current) recognition = null;
      const transcript = event.results[0][0].transcript;
      handleCommand(transcript);
    };
    current.onerror = (event) => {
      if (recognition === current) recognition = null;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        say(TEXT.unsupported);
      } else {
        // no-speech / aborted / network: stay quiet instead of looping;
        // the listener can tap the large switch or the listen button.
        announce(TEXT.notUnderstood);
      }
    };
    current.onend = () => {
      if (recognition === current) recognition = null;
    };
    try {
      current.start();
    } catch (_) {
      if (recognition === current) recognition = null;
      say(TEXT.unsupported);
    }
  }

  /* The on-screen listen button keeps its tap-to-start / tap-to-stop
   * behaviour for sighted helpers. */
  function listen() {
    if (recognition) {
      stopListening();
      return;
    }
    startListening();
  }

  /* ---------- large Dari guide button + panel ---------- */

  const style = document.createElement("style");
  style.textContent = `
  /* One voice switch only: the separate AI and live-chat launchers are
   * hidden; their panels stay in the page and the AI guide opens by
   * saying «راهنمای هوشمند» to this switch. */
  #tadabburAiLauncher,#tqLiveLaunch{display:none!important}
  #tadabburDariGuideButton{position:fixed;z-index:9998;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));width:min(430px,calc(100vw - 32px));border:2px solid #e8cd8a;border-radius:999px;background:radial-gradient(120% 160% at 50% 0%,#2a6b47 0%,#173d2a 55%,#071a12 100%);color:#fbeec4;padding:18px 24px;box-shadow:0 10px 34px #000a,0 0 0 4px #d8b66b26,0 0 28px #d8b66b40,inset 0 1px 0 #ffe9b866;font:800 20px system-ui;letter-spacing:.01em;cursor:pointer;min-height:66px;text-align:center}
  #tadabburDariGuideButton:active{transform:translateX(-50%) scale(.985)}
  #tadabburDariGuideButton:focus-visible,#tadabburDariGuidePanel button:focus-visible{outline:3px solid #f1d48f;outline-offset:2px}
  #tadabburDariGuidePanel{position:fixed;z-index:9999;left:50%;transform:translateX(-50%);bottom:calc(98px + env(safe-area-inset-bottom));width:min(430px,calc(100vw - 24px));display:none;flex-direction:column;gap:10px;padding:16px;border:1px solid #c9aa65;border-radius:20px;background:#10251b;color:#f8f0df;box-shadow:0 12px 45px #0009;font-family:system-ui,sans-serif}
  #tadabburDariGuidePanel.open{display:flex}
  #tadabburDariGuidePanel h2{margin:0;font-size:18px;color:#f1d48f}
  #tadabburDariGuidePanel button{border:1px solid #c6a967;border-radius:14px;padding:16px;background:#1c5035;color:#fff;font-size:17px;font-weight:700;cursor:pointer;min-height:56px;text-align:right}
  @media(max-width:600px){#tadabburDariGuideButton{bottom:calc(76px + env(safe-area-inset-bottom));font-size:18px;min-height:62px}#tadabburDariGuidePanel{bottom:calc(152px + env(safe-area-inset-bottom))}}
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "tadabburDariGuideButton";
  button.type = "button";
  button.lang = "fa-AF";
  button.textContent = TEXT.button;
  button.setAttribute("aria-label", TEXT.buttonLabel);
  button.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.id = "tadabburDariGuidePanel";
  panel.lang = "fa-AF";
  panel.dir = "rtl";
  panel.setAttribute("aria-label", TEXT.panelLabel);
  panel.innerHTML =
    "<h2>راهنمای صوتی دری</h2>" +
    '<button type="button" id="tadabburDariGuideListen"></button>' +
    '<button type="button" id="tadabburDariGuideHelp"></button>' +
    '<button type="button" id="tadabburDariGuideSurahs"></button>' +
    '<button type="button" id="tadabburDariGuideStop"></button>' +
    '<button type="button" id="tadabburDariGuideClose"></button>';

  document.body.append(button, panel);
  const $ = (id) => document.getElementById(id);
  const setButton = (id, text, label) => {
    const el = $(id);
    el.textContent = text;
    el.setAttribute("aria-label", label);
    el.lang = "fa-AF";
    return el;
  };
  setButton("tadabburDariGuideListen", TEXT.listen, TEXT.listenLabel)
    .addEventListener("click", listen);
  setButton("tadabburDariGuideHelp", TEXT.help, TEXT.helpLabel)
    .addEventListener("click", () => runMenuCommand(2));
  setButton("tadabburDariGuideSurahs", TEXT.surahs, TEXT.surahsLabel)
    .addEventListener("click", () => runMenuCommand(3));
  setButton("tadabburDariGuideStop", TEXT.stop, TEXT.stopLabel)
    .addEventListener("click", () => runMenuCommand(4));
  setButton("tadabburDariGuideClose", "✕ " + TEXT.close, TEXT.close)
    .addEventListener("click", () => toggleGuide(false));

  async function toggleGuide(open) {
    guideOpen = open;
    panel.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    if (open) {
      window.TadabburTranslationVoice?.enable?.();
      $("tadabburDariGuideListen")?.focus();
      await say(TEXT.welcome);
      /* One tap is the whole switch: hear the five commands numbered,
       * then the microphone opens by itself. */
      if (guideOpen && (await speakMenu())) startListening();
    } else {
      cancelMenu();
      stopListening();
      stopSpeaking();
      announce(TEXT.closed);
      button.focus();
    }
  }
  button.addEventListener("click", () => toggleGuide(!guideOpen));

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

  window.TadabburDariGuide = {
    open: () => toggleGuide(true),
    close: () => toggleGuide(false),
    say,
    listen,
    speakMenu,
    handleCommand,
  };
})();
