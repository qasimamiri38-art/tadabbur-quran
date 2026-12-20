/* Tadabbur Quran: optional spoken Dari translation after each recited ayah. */
(() => {
  "use strict";
  if (window.TadabburTranslationVoice) return;
  const STORAGE_KEY = "tadabbur-spoken-translation-enabled";
  let enabled = localStorage.getItem(STORAGE_KEY) !== "false";
  const cache = new Map();
  let speakingChain = Promise.resolve();
  let speechGeneration = 0;
  let activeUtterance = null;
  let activeSpeechFinish = null;
  let activeSynth = null;

  function waitForVoices() {
    const synth = window.speechSynthesis;
    if (!synth) return Promise.resolve([]);
    const voices = synth.getVoices?.() || [];
    if (voices.length) return Promise.resolve(voices);
    return new Promise(resolve => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(synth.getVoices?.() || []);
      };
      synth.addEventListener?.("voiceschanged", finish, { once: true });
      window.setTimeout(finish, 1200);
    });
  }

  function choosePersianVoice(voices) {
    const persian = voices.filter(v => /^(fa|prs)(-|$)/i.test(v.lang || ""));
    const femaleHint = /female|woman|zira|sara|sahar|shabnam|farah|ava|niloofar|parisa|samantha|karen|moira|tessa|victoria/i;
    return persian.find(v => v.gender === "female") ||
      persian.find(v => femaleHint.test(v.name || "")) ||
      persian.find(v => v.localService) ||
      persian[0] ||
      null;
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

  async function speak(text, force = false) {
    if ((!enabled && !force) || !("speechSynthesis" in window)) return false;
    const generation=++speechGeneration;
    const synth = window.speechSynthesis;
    if(activeSpeechFinish){
      synth.cancel();
      activeSpeechFinish(false);
      activeSpeechFinish=null;
      activeUtterance=null;
      activeSynth=null;
    }
    synth.resume?.();
    const voices = await waitForVoices();
    if(generation!==speechGeneration)return false;
    const voice = choosePersianVoice(voices);
    const speakTask = () => new Promise(resolve => {
      if(generation!==speechGeneration){resolve(false);return;}
      let resolved = false;
      let watchdog = null;
      const finish = value => {
        if (resolved) return;
        resolved = true;
        if(watchdog)window.clearTimeout(watchdog);
        if(activeSpeechFinish===finish){
          activeSpeechFinish=null;
          activeUtterance=null;
          activeSynth=null;
        }
        resolve(value);
      };
      try {
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        if (voice) utterance.voice = voice;
        utterance.lang = voice?.lang || "fa-IR";
        utterance.rate = 0.88;
        utterance.pitch = 1.04;
        utterance.volume = 1;
        utterance.onend = () => finish(true);
        utterance.onerror = () => {
          if(generation!==speechGeneration){finish(false);return;}
          if (!voice) return finish(false);
          synth.cancel();
          const fallback = new SpeechSynthesisUtterance(text);
          fallback.lang = "fa-IR";
          fallback.rate = 0.88;
          fallback.pitch = 1.04;
          fallback.volume = 1;
          fallback.onend = () => {if(generation===speechGeneration)finish(true);else finish(false);};
          fallback.onerror = () => {finish(false);};
          synth.speak(fallback);
        };
        synth.resume();
        activeUtterance=utterance;
        activeSynth=synth;
        activeSpeechFinish=finish;
        synth.speak(utterance);
        const watchdogMs = Math.max(60000, Math.min(180000, text.length * 250));
        watchdog = window.setTimeout(() => {
          synth.cancel();
          finish(false);
        }, watchdogMs);
      } catch (_) { finish(false); }
    });
    speakingChain = speakingChain.then(speakTask, speakTask);
    return await speakingChain;
  }

  window.TadabburTranslationVoice = {
    get enabled() { return enabled; },
    enable() { enabled = true; localStorage.setItem(STORAGE_KEY, "true"); },
    cancel() {
      speechGeneration++;
      if(activeSpeechFinish)activeSpeechFinish(false);
      activeSpeechFinish=null;
      activeUtterance=null;
      activeSynth=null;
      window.speechSynthesis?.cancel?.();
    },
    disable() {
      speechGeneration++;
      if(activeSpeechFinish)activeSpeechFinish(false);
      activeSpeechFinish=null;
      activeUtterance=null;
      activeSynth=null;
      window.speechSynthesis?.cancel?.();
      enabled = false;
      localStorage.setItem(STORAGE_KEY, "false");
    },
    async speakAyah(surah, ayah) {
      if (!enabled) return;
      const text = await translationFor(Number(surah), Number(ayah));
      await speak(text);
    },
    async speakText(text) { return text ? await speak(String(text), true) : false; }
  };
  document.addEventListener("tadabbur:translation-voice", event => {
    const action = event.detail?.action;
    if (action === "on") window.TadabburTranslationVoice.enable();
    if (action === "off") window.TadabburTranslationVoice.disable();
  });
})();