/* Tadabbur Quran: optional spoken Dari translation after each recited ayah. */
(() => {
  "use strict";
  if (window.TadabburTranslationVoice) return;
  const STORAGE_KEY = "tadabbur-spoken-translation-enabled";
  let enabled = localStorage.getItem(STORAGE_KEY) !== "false";
  const cache = new Map();
  let currentUtterance = null;

  function chooseFemalePersianVoice() {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const persian = voices.filter(v => /^(fa|prs)(-|$)/i.test(v.lang));
    const femaleHint = /female|woman|zira|sara|sahar|shabnam|farah|ava|niloofar|parisa|google.*فارسی/i;
    return persian.find(v => femaleHint.test(v.name)) || persian.find(v => /^fa-AF$/i.test(v.lang)) || persian[0] || null;
  }

  async function translationFor(surah, ayah) {
    if (!cache.has(surah)) {
      const pending = (async () => {
        if (typeof window.fetchTranslationForReader !== "function") {
          throw new Error("Dari translation library is not ready.");
        }
        return await window.fetchTranslationForReader(surah);
      })();
      cache.set(surah, pending);
    }
    const rows = await cache.get(surah);
    const text = rows instanceof Map ? rows.get(Number(ayah)) : null;
    if (!text || !String(text).trim()) throw new Error("Dari translation for this ayah was not found.");
    return String(text).trim();
  }

  function speak(text) {
    if (!enabled || !("speechSynthesis" in window)) return Promise.resolve();
    return new Promise(resolve => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = chooseFemalePersianVoice();
        utterance.lang = voice?.lang || "fa-AF";
        if (voice) utterance.voice = voice;
        utterance.rate = 0.86;
        utterance.pitch = voice ? 1.08 : 1.18;
        utterance.volume = 1;
        currentUtterance = utterance;
        utterance.onend = () => { currentUtterance = null; resolve(); };
        utterance.onerror = () => { currentUtterance = null; resolve(); };
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utterance);
      } catch (_) { currentUtterance = null; resolve(); }
    });
  }

  window.TadabburTranslationVoice = {
    get enabled() { return enabled; },
    enable() { enabled = true; localStorage.setItem(STORAGE_KEY, "true"); },
    disable() { enabled = false; localStorage.setItem(STORAGE_KEY, "false"); window.speechSynthesis?.cancel?.(); },
    async speakAyah(surah, ayah) {
      if (!enabled) return;
      const text = await translationFor(Number(surah), Number(ayah));
      await speak(text);
    },
    async speakText(text) { if (text) await speak(String(text)); }
  };
  document.addEventListener("tadabbur:translation-voice", event => {
    const action = event.detail?.action;
    if (action === "on") window.TadabburTranslationVoice.enable();
    if (action === "off") window.TadabburTranslationVoice.disable();
  });
})();