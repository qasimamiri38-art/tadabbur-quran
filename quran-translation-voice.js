/* Tadabbur Quran: spoken Dari voice layer.
 *
 * One shared voice for the whole app:
 *  - Dari translation of every ayah (all 114 surahs) after the qari recites.
 *  - The AI guide's spoken answers.
 *  - The blind-guide mode (dari-voice-guide.js).
 *
 * Voice order:
 *  1. Cloud voice: a warm female voice directed to speak clear Afghan Dari
 *     (fa-AF), served by our own Supabase Edge Function "dari-voice" so the
 *     provider API key never reaches the browser. Same beautiful voice on
 *     every phone, including iPhones that ship no Dari voice at all.
 *  2. Graceful fallback: the best female Persian voice already on the device
 *     (prs / fa-AF first, then fa), spoken slowly. This keeps the app usable
 *     before the cloud function is deployed, or if it is ever unreachable.
 *
 * Public API is unchanged from the previous version so index.html and
 * quran-assistant.js keep working: enabled, enable(), disable(), cancel(),
 * speakAyah(surah, ayah), speakText(text), and the
 * "tadabbur:translation-voice" event with {action: "on" | "off"}.
 *
 * Optional override before this script loads:
 *   window.TadabburDariVoiceConfig = { endpoint: "https://…/dari-voice" };
 * Set endpoint to "" to disable the cloud voice and use the device voice only.
 */
(() => {
  "use strict";
  if (window.TadabburTranslationVoice) return;

  const STORAGE_KEY = "tadabbur-spoken-translation-enabled";
  const DEFAULT_ENDPOINT =
    "https://qwneuagotrskouuwikak.supabase.co/functions/v1/dari-voice";
  const config = window.TadabburDariVoiceConfig || {};
  const endpoint =
    typeof config.endpoint === "string" ? config.endpoint : DEFAULT_ENDPOINT;

  let enabled = localStorage.getItem(STORAGE_KEY) !== "false";
  const translationCache = new Map(); // surah -> Promise<Map<ayah, text>>
  const audioCache = new Map(); // text -> Promise<Blob> (cloud audio)
  let speechGeneration = 0;
  let activeAudio = null;
  let activeFinish = null;
  let cloudUnavailableUntil = 0; // back off after a cloud failure

  /* ---------- device (browser) voice fallback ---------- */

  function chooseFemaleDariVoice(voices) {
    const femaleHint =
      /female|woman|zira|sara|sahar|shabnam|farah|ava|niloofar|parisa|dilara|latifa/i;
    const rank = (voice) => {
      const lang = (voice.lang || "").toLowerCase();
      if (lang === "prs" || lang.startsWith("prs-")) return 0; // Dari
      if (lang === "fa-af") return 1; // Afghan Persian
      if (lang.startsWith("fa-af")) return 2;
      if (lang === "fa" || lang.startsWith("fa-")) return 3; // other Persian
      return 99;
    };
    const persian = voices
      .filter((v) => rank(v) < 99)
      .sort((a, b) => rank(a) - rank(b));
    return (
      persian.find((v) => v.gender === "female" && rank(v) <= 2) ||
      persian.find((v) => femaleHint.test(v.name || "") && rank(v) <= 2) ||
      persian.find((v) => rank(v) <= 2) ||
      persian.find((v) => v.gender === "female") ||
      persian.find((v) => femaleHint.test(v.name || "")) ||
      persian.find((v) => v.localService) ||
      persian[0] ||
      null
    );
  }

  function speakWithDeviceVoice(text, generation, options = {}) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window)) return resolve(false);
      const synth = window.speechSynthesis;
      let resolved = false;
      let watchdog = null;
      let resumeKeeper = null;
      const finish = (value) => {
        if (resolved) return;
        resolved = true;
        if (watchdog) window.clearTimeout(watchdog);
        if (resumeKeeper) window.clearInterval(resumeKeeper);
        if (activeFinish === finish) activeFinish = null;
        resolve(value);
      };
      const attempt = (useVoice) => {
        if (generation !== speechGeneration) return finish(false);
        const voices = synth.getVoices?.() || [];
        const voice = useVoice ? chooseFemaleDariVoice(voices) : null;
        const utterance = new SpeechSynthesisUtterance(text);
        if (voice) utterance.voice = voice;
        // Ask for Afghan Dari even when the device only has another Persian
        // voice; browsers then pick the closest match they have.
        utterance.lang = voice?.lang || "fa-AF";
        utterance.rate = 0.85; // slow and clear for blind listeners
        utterance.pitch = 1.04;
        utterance.volume = 1;
        utterance.onend = () => finish(generation === speechGeneration);
        utterance.onerror = () => {
          if (generation !== speechGeneration) return finish(false);
          if (useVoice) {
            synth.cancel();
            // one retry with the browser default voice, after a breath
            window.setTimeout(() => attempt(false), 90);
          } else {
            finish(false);
          }
        };
        activeFinish = finish;
        synth.resume();
        synth.speak(utterance);
        /* Chrome silently pauses long utterances after ~15 seconds;
         * a gentle resume() keeps one continuous voice instead of
         * stop-start fragments. */
        if (resumeKeeper) window.clearInterval(resumeKeeper);
        resumeKeeper = window.setInterval(() => {
          if (generation === speechGeneration && synth.speaking) synth.resume();
        }, 8000);
      };
      try {
        if (options.cancelFirst === false) {
          /* Sequence playback: the previous chunk already ended, so do
           * not cancel() here — cancelling between chunks is what made
           * the guide sound like short chopped bursts. */
          attempt(true);
        } else {
          const wasSpeaking = synth.speaking || synth.pending;
          synth.cancel();
          /* cancel() immediately followed by speak() drops or stutters
           * the new utterance on Android Chrome; give it a breath. */
          if (wasSpeaking) window.setTimeout(() => attempt(true), 90);
          else attempt(true);
        }
        const watchdogMs = Math.max(60000, Math.min(240000, text.length * 300));
        watchdog = window.setTimeout(() => {
          synth.cancel();
          finish(false);
        }, watchdogMs);
      } catch (_) {
        finish(false);
      }
    });
  }

  /* ---------- cloud female Dari voice ---------- */

  function fetchCloudAudio(text) {
    if (!audioCache.has(text)) {
      const pending = (async () => {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!response.ok) {
          throw new Error("Dari voice service answered " + response.status);
        }
        const blob = await response.blob();
        if (!blob.size) throw new Error("Dari voice service sent empty audio");
        return blob;
      })();
      // Do not cache failures: a later attempt may succeed.
      pending.catch(() => audioCache.delete(text));
      audioCache.set(text, pending);
    }
    return audioCache.get(text);
  }

  function playAudioBlob(blob, generation) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      let resolved = false;
      const finish = (value) => {
        if (resolved) return;
        resolved = true;
        URL.revokeObjectURL(url);
        if (activeAudio === audio) activeAudio = null;
        if (activeFinish === finish) activeFinish = null;
        resolve(value);
      };
      audio.onended = () => finish(generation === speechGeneration);
      audio.onerror = () => finish(false);
      activeAudio = audio;
      activeFinish = finish;
      audio.play().catch(() => finish(false));
    });
  }

  async function speakWithCloudVoice(text, generation, prefetched) {
    if (!endpoint || Date.now() < cloudUnavailableUntil) return false;
    try {
      const blob = prefetched ? await prefetched : await fetchCloudAudio(text);
      if (!blob) throw new Error("Dari voice prefetch failed");
      if (generation !== speechGeneration) return false;
      return await playAudioBlob(blob, generation);
    } catch (_) {
      // Function not deployed yet, key missing, or network problem:
      // fall back to the device voice and retry the cloud in a few minutes.
      cloudUnavailableUntil = Date.now() + 5 * 60 * 1000;
      return false;
    }
  }

  /* ---------- shared speak / stop ---------- */

  function stopCurrent() {
    if (activeAudio) {
      try { activeAudio.pause(); } catch (_) {}
      activeAudio = null;
    }
    if (activeFinish) {
      const finish = activeFinish;
      activeFinish = null;
      finish(false);
    }
    window.speechSynthesis?.cancel?.();
  }

  async function speak(text, force = false) {
    if ((!enabled && !force) || !text) return false;
    const generation = ++speechGeneration;
    stopCurrent();
    const clean = String(text).trim();
    if (!clean) return false;
    if (await speakWithCloudVoice(clean, generation)) return true;
    if (generation !== speechGeneration) return false;
    return speakWithDeviceVoice(clean, generation);
  }

  /* Speak several short texts as one smooth sequence (the numbered guide
   * menu, the surah-name list). Previously each chunk was its own
   * speak() call: every chunk cancelled the voice, then waited for a
   * fresh cloud-TTS network round trip before a short burst of audio —
   * heard on the phone as choppy "dat dat dat" fragments. Here the
   * voice is stopped only once at the start, the next chunk's cloud
   * audio is fetched while the current chunk is still playing, and
   * device-voice chunks follow each other without cancel() between
   * them. Returns false if interrupted (cancel/new speech) midway. */
  async function speakSequence(texts, pauseMs = 500) {
    const chunks = (Array.isArray(texts) ? texts : [texts])
      .map((text) => String(text || "").trim())
      .filter(Boolean);
    if (!chunks.length) return false;
    const generation = ++speechGeneration;
    stopCurrent();
    const cloudReady = () => endpoint && Date.now() >= cloudUnavailableUntil;
    let prefetched = cloudReady()
      ? fetchCloudAudio(chunks[0]).catch(() => null)
      : null;
    for (let i = 0; i < chunks.length; i++) {
      if (generation !== speechGeneration) return false;
      const currentPrefetch = prefetched;
      prefetched = null;
      const spoken = (async () => {
        if (await speakWithCloudVoice(chunks[i], generation, currentPrefetch)) {
          return true;
        }
        if (generation !== speechGeneration) return false;
        return speakWithDeviceVoice(chunks[i], generation, {
          cancelFirst: i === 0,
        });
      })();
      /* Fetch the next chunk while this one plays, so there is no
       * silent network gap between numbered commands. */
      if (i + 1 < chunks.length && cloudReady()) {
        prefetched = fetchCloudAudio(chunks[i + 1]).catch(() => null);
      }
      if (!(await spoken)) return false;
      if (i + 1 < chunks.length && pauseMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, pauseMs));
      }
    }
    return generation === speechGeneration;
  }

  /* ---------- Dari translation for every ayah of all 114 surahs ---------- */

  async function translationFor(surah, ayah) {
    if (!translationCache.has(surah)) {
      const pending = (async () => {
        if (typeof window.fetchTranslationForReader !== "function") {
          throw new Error("Dari translation library is not ready.");
        }
        return await window.fetchTranslationForReader(surah);
      })();
      pending.catch(() => translationCache.delete(surah));
      translationCache.set(surah, pending);
    }
    const rows = await translationCache.get(surah);
    const text = rows instanceof Map ? rows.get(Number(ayah)) : null;
    if (!text || !String(text).trim()) {
      throw new Error("Dari translation for this ayah was not found.");
    }
    return String(text).trim();
  }

  window.TadabburTranslationVoice = {
    get enabled() { return enabled; },
    enable() {
      enabled = true;
      localStorage.setItem(STORAGE_KEY, "true");
    },
    disable() {
      speechGeneration++;
      stopCurrent();
      enabled = false;
      localStorage.setItem(STORAGE_KEY, "false");
    },
    cancel() {
      speechGeneration++;
      stopCurrent();
    },
    async speakAyah(surah, ayah) {
      if (!enabled) return;
      const text = await translationFor(Number(surah), Number(ayah));
      await speak(text);
    },
    async speakText(text) {
      return text ? speak(String(text), true) : false;
    },
    async speakSequence(texts, pauseMs) {
      return speakSequence(texts, pauseMs);
    },
  };

  document.addEventListener("tadabbur:translation-voice", (event) => {
    const action = event.detail?.action;
    if (action === "on") window.TadabburTranslationVoice.enable();
    if (action === "off") window.TadabburTranslationVoice.disable();
  });
})();
