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
    const persian = voices.filter(v => /^(fa|prs)(-|$)/i.test(v.lang || ""));
    const femaleHint = /female|woman|zira|sara|sahar|shabnam|farah|ava|niloofar|parisa|samantha|karen|moira|tessa|victoria/i;
    return persian.find(v => v.gender === "female") ||
      persian.find(v => femaleHint.test(v.name || "")) || null;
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

  function speak(text, force = false) {
    if ((!enabled && !force) || !("speechSynthesis" in window)) return Promise.resolve();
    const voice = chooseFemalePersianVoice();
    if (!voice) {
      const status = document.getElementById("status");
      if (status) status.textContent = "صدای زنانهٔ دری/فارسی در این دستگاه موجود نیست؛ صدای دیگری را جایگزین نمی‌کنیم.";
      return Promise.resolve();
    }
    return new Promise(resolve => {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.88;
        utterance.pitch = 1.04;
        utterance.volume = 1;
        utterance.onend = resolve;
        utterance.onerror = resolve;
        synth.resume();
        synth.speak(utterance);
      } catch (_) { resolve(); }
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
    async speakText(text) { if (text) await speak(String(text), true); }
  };
  document.addEventListener("tadabbur:translation-voice", event => {
    const action = event.detail?.action;
    if (action === "on") window.TadabburTranslationVoice.enable();
    if (action === "off") window.TadabburTranslationVoice.disable();
  });
})();