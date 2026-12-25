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
  /* Which voice actually spoke last ("cloud" | "device" | ""), shown
   * in the guide status line so a phone test tells us the path. */
  let lastVoicePath = "";
  function noteVoicePath(path) {
    lastVoicePath = path;
    try {
      document.dispatchEvent(
        new CustomEvent("tadabbur:voice-path", { detail: { path } })
      );
    } catch (_) {}
  }
  /* iOS Safari is where the guide still sounded like "dad dad dad"
   * after the first smooth-speech fix, so its quirks get explicit
   * handling below: one gesture-unlocked audio element reused for
   * every cloud clip, no resume() keeper, and the whole menu spoken
   * as one merged utterance instead of many short chunks. */
  const IS_IOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let sharedAudio = null;
  let audioPrimed = false;

  /* Unlock audio inside a real tap. On iOS, audio.play() and
   * speechSynthesis.speak() that start after an await (for example
   * after the cloud-voice network fetch) are outside the tap and can
   * be refused or start-stop; a silent play inside the tap unlocks
   * the shared element for the rest of the session. */
  function prime() {
    try {
      if (!sharedAudio) {
        sharedAudio = new Audio();
        sharedAudio.preload = "auto";
      }
      if (!audioPrimed) {
        audioPrimed = true;
        sharedAudio.muted = true;
        sharedAudio.src =
          "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
        const played = sharedAudio.play();
        if (played?.catch) played.catch(() => {});
        window.setTimeout(() => {
          try {
            sharedAudio.pause();
            sharedAudio.removeAttribute("src");
            sharedAudio.muted = false;
          } catch (_) {}
        }, 60);
      }
    } catch (_) {}
    try {
      if (IS_IOS && "speechSynthesis" in window) {
        const silent = new SpeechSynthesisUtterance(" ");
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
      }
    } catch (_) {}
  }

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

  /* Split a long block into sentence-sized pieces for the device
   * voice. The pieces are queued into speechSynthesis all at once so
   * the system plays them back to back; awaiting each piece's onend
   * before speaking the next (the old way) left a gap after every
   * fragment on iOS — one of the "dad dad dad" causes. */
  function splitForDeviceVoice(text, maxChars = 220) {
    const sentences = String(text).match(/[^.!؟?؛\n]+[.!؟?؛]?/g) || [text];
    const pieces = [];
    let current = "";
    for (const sentence of sentences) {
      const part = sentence.trim();
      if (!part) continue;
      if (current && (current + " " + part).length > maxChars) {
        pieces.push(current);
        current = part;
      } else {
        current = current ? current + " " + part : part;
      }
      while (current.length > maxChars) {
        pieces.push(current.slice(0, maxChars));
        current = current.slice(maxChars).trim();
      }
    }
    if (current) pieces.push(current);
    return pieces.length ? pieces : [text];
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
        /* iOS: ONE utterance for the whole block. Splitting into
         * sentence pieces queued back-to-back still left audible
         * gaps/stutter between pieces on iPhone ("dad dad"); iOS
         * handles one long utterance smoothly. Other browsers keep
         * sentence pieces (Chrome long-utterance pause bug). */
        const pieces = IS_IOS ? [text] : splitForDeviceVoice(text);
        let started = false;
        pieces.forEach((piece, index) => {
          const utterance = new SpeechSynthesisUtterance(piece);
          if (voice) utterance.voice = voice;
          // Ask for Afghan Dari even when the device only has another
          // Persian voice; browsers then pick the closest match.
          utterance.lang = voice?.lang || "fa-AF";
          utterance.rate = IS_IOS ? 0.95 : 0.9; // slow and clear for blind listeners
          utterance.pitch = 1.04;
          utterance.volume = 1;
          utterance.onstart = () => { started = true; noteVoicePath("device"); };
          if (index === pieces.length - 1) {
            utterance.onend = () => finish(generation === speechGeneration);
          }
          utterance.onerror = () => {
            if (generation !== speechGeneration) return finish(false);
            if (useVoice && !started) {
              synth.cancel();
              // one retry with the browser default voice, after a breath
              window.setTimeout(() => attempt(false), 90);
            } else if (index === pieces.length - 1) {
              finish(false);
            }
          };
          synth.speak(utterance);
        });
        activeFinish = finish;
        /* Chrome silently pauses long utterances after ~15 seconds; a
         * gentle resume() keeps one continuous voice there. On iOS the
         * same resume() calls can themselves stutter the voice, and
         * iOS does not have Chrome's pause bug, so skip it there. */
        if (!IS_IOS) {
          if (resumeKeeper) window.clearInterval(resumeKeeper);
          resumeKeeper = window.setInterval(() => {
            if (generation === speechGeneration && synth.speaking) synth.resume();
          }, 8000);
        }
      };
      try {
        if (options.cancelFirst === false) {
          /* Sequence playback: the previous block already ended, so do
           * not cancel() here — cancelling between blocks is what made
           * the guide sound like short chopped bursts. */
          attempt(true);
        } else {
          const wasSpeaking = synth.speaking || synth.pending;
          synth.cancel();
          /* cancel() immediately followed by speak() drops or stutters
           * the new utterance; give it a breath. */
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

  /* Fixed guide texts (welcome, menu, common answers) must not cost a
   * fresh cloud request on every tap: the Gemini preview model has a
   * small per-minute quota and answers 429 under burst use (verified
   * live 2026-12-25: menu request -> 502 wrapping Gemini 429), which
   * dropped the guide to the iPhone device voice mid-menu. Successful
   * clips are kept in Cache Storage across sessions, so each fixed
   * text is fetched once ever; a 429/502 is retried with backoff
   * before any fallback to the device voice. */
  const AUDIO_CACHE_NAME = "tadabbur-dari-voice-audio-v1";
  function audioCacheKey(text) {
    return new Request(
      "https://tadabbur.invalid/dari-voice/" +
        encodeURIComponent(text).slice(0, 900)
    );
  }
  async function readPersistentAudio(text) {
    try {
      if (!("caches" in window)) return null;
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const hit = await cache.match(audioCacheKey(text));
      if (!hit) return null;
      const blob = await hit.blob();
      return blob.size ? blob : null;
    } catch (_) {
      return null;
    }
  }
  async function storePersistentAudio(text, blob) {
    try {
      if (!("caches" in window)) return;
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await cache.put(
        audioCacheKey(text),
        new Response(blob, { headers: { "Content-Type": blob.type || "audio/wav" } })
      );
    } catch (_) {}
  }
  const sleep = (ms) => new Promise((r) => window.setTimeout(r, ms));
  async function requestCloudAudio(text) {
    const cached = await readPersistentAudio(text);
    if (cached) return cached;
    let lastError = null;
    /* Quota (429) and gateway (502) failures are transient: retry
     * twice with backoff instead of abandoning the cloud voice for
     * five minutes on the first failure. */
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await sleep(attempt === 1 ? 1800 : 4000);
      /* Long blocks (the 457-char menu) can take well over 10 s to
       * generate; the old 10 s abort killed them before fallback. */
      const controller = new AbortController();
      const timer = window.setTimeout(
        () => controller.abort(),
        text.length > 200 ? 30000 : 15000
      );
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const error = new Error(
            "Dari voice service answered " + response.status
          );
          error.status = response.status;
          throw error;
        }
        const blob = await response.blob();
        if (!blob.size) throw new Error("Dari voice service sent empty audio");
        storePersistentAudio(text, blob);
        return blob;
      } catch (error) {
        lastError = error;
        const retryable =
          error?.name === "AbortError" ||
          [429, 500, 502, 503, 504].includes(error?.status);
        if (!retryable) break;
      } finally {
        window.clearTimeout(timer);
      }
    }
    throw lastError || new Error("Dari voice service unreachable");
  }
  function fetchCloudAudio(text) {
    if (!audioCache.has(text)) {
      const pending = requestCloudAudio(text);
      // Do not cache failures: a later attempt may succeed.
      pending.catch(() => audioCache.delete(text));
      audioCache.set(text, pending);
    }
    return audioCache.get(text);
  }

  function playAudioBlob(blob, generation) {
    return new Promise((resolve) => {
      /* Reuse ONE audio element for every clip. Creating a new
       * Audio() per chunk (the old way) is unreliable on iOS: each
       * new element starts outside the tap that unlocked audio, so
       * play() can be refused or start-stop between chunks. The
       * shared element is unlocked by prime() inside the first tap. */
      if (!sharedAudio) {
        sharedAudio = new Audio();
        sharedAudio.preload = "auto";
      }
      const audio = sharedAudio;
      const url = URL.createObjectURL(blob);
      let resolved = false;
      const finish = (value) => {
        if (resolved) return;
        resolved = true;
        audio.onended = null;
        audio.onerror = null;
        URL.revokeObjectURL(url);
        if (activeAudio === audio) activeAudio = null;
        if (activeFinish === finish) activeFinish = null;
        resolve(value);
      };
      audio.onended = () => finish(generation === speechGeneration);
      audio.onerror = () => finish(false);
      activeAudio = audio;
      activeFinish = finish;
      audio.muted = false;
      audio.src = url;
      audio.play().catch(() => finish(false));
    });
  }

  async function speakWithCloudVoice(text, generation, prefetched) {
    if (!endpoint) return false;
    if (Date.now() < cloudUnavailableUntil && !prefetched) {
      /* In quota backoff, still serve texts already in the persistent
       * cache (welcome/menu) — they cost no cloud request. */
      const cached = await readPersistentAudio(text);
      if (!cached) return false;
      if (generation !== speechGeneration) return false;
      const playedCached = await playAudioBlob(cached, generation);
      if (playedCached) noteVoicePath("cloud");
      return playedCached;
    }
    try {
      const blob = prefetched ? await prefetched : await fetchCloudAudio(text);
      if (!blob) throw new Error("Dari voice prefetch failed");
      if (generation !== speechGeneration) return false;
      const played = await playAudioBlob(blob, generation);
      if (!played && generation === speechGeneration) {
        /* Playback itself was refused (iOS autoplay rules) or failed:
         * back off like a fetch failure so the rest of this sequence
         * stays on one voice instead of alternating cloud/device
         * fragments chunk by chunk. */
        cloudUnavailableUntil = Date.now() + 60 * 1000;
      }
      if (played) noteVoicePath("cloud");
      return played;
    } catch (_) {
      // Quota exhausted or network problem: fall back to the device
      // voice for this utterance and retry the cloud in a minute
      // (the Gemini quota window is per-minute, not five). Cached
      // fixed texts still play from Cache Storage meanwhile.
      cloudUnavailableUntil = Date.now() + 60 * 1000;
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

  /* Merge short texts into a few large blocks before speaking. The
   * numbered menu used to go out as seven short chunks; even with
   * prefetch, every chunk boundary on iOS meant a new audio element
   * or a new utterance, a 500 ms pause and an ended-event gap —
   * heard as "dad dad dad". Merged, the welcome + intro + five
   * numbered commands are ONE cloud request / one device-voice queue,
   * and the sentence punctuation inside gives the clear pauses
   * between commands. Long lists (surah names) become a handful of
   * large blocks instead of dozens of fragments. */
  function mergeChunks(texts, maxChars = 700) {
    const blocks = [];
    let current = "";
    for (const raw of texts) {
      let part = String(raw || "").trim();
      if (!part) continue;
      if (!/[.!؟?؛]$/.test(part)) part += ".";
      if (current && (current + " " + part).length > maxChars) {
        blocks.push(current);
        current = part;
      } else {
        current = current ? current + " " + part : part;
      }
    }
    if (current) blocks.push(current);
    return blocks;
  }

  async function speakSequence(texts, pauseMs = 500) {
    const chunks = mergeChunks(Array.isArray(texts) ? texts : [texts]);
    if (!chunks.length) return false;
    const generation = ++speechGeneration;
    stopCurrent();
    /* Decide the voice path once for the whole sequence: if the cloud
     * fails on the first block, every remaining block uses the device
     * voice (and vice versa the cloud is not retried mid-sequence),
     * so the listener never hears two voices alternating. */
    let useCloud = Boolean(endpoint) && Date.now() >= cloudUnavailableUntil;
    const prefetches = new Map();
    const prefetch = (index) => {
      if (useCloud && index < chunks.length && !prefetches.has(index)) {
        prefetches.set(index, fetchCloudAudio(chunks[index]).catch(() => null));
      }
    };
    prefetch(0);
    prefetch(1);
    for (let i = 0; i < chunks.length; i++) {
      if (generation !== speechGeneration) return false;
      prefetch(i + 1);
      prefetch(i + 2);
      let spoken = false;
      if (useCloud) {
        spoken = await speakWithCloudVoice(
          chunks[i],
          generation,
          prefetches.get(i)
        );
        if (!spoken) useCloud = false;
      }
      if (!spoken) {
        if (generation !== speechGeneration) return false;
        spoken = await speakWithDeviceVoice(chunks[i], generation, {
          cancelFirst: i === 0,
        });
      }
      if (!spoken) return false;
      if (i + 1 < chunks.length) {
        /* Pauses between commands now come from the punctuation
         * inside each merged block; only a short breath is needed
         * between blocks. */
        await new Promise((resolve) =>
          window.setTimeout(resolve, Math.min(pauseMs, 200))
        );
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
    /* Call inside a tap so iOS unlocks audio/speech for later,
     * gesture-less playback (cloud clips, wake-phrase answers). */
    prime,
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
    get lastVoicePath() { return lastVoicePath; },
    /* Fetch (and persistently cache) fixed guide texts in the
     * background, one at a time with pauses so the per-minute cloud
     * quota is not burst. Called on page load; by the first tap the
     * welcome/menu usually play instantly from cache. */
    async prewarm(texts) {
      if (!endpoint) return;
      for (const text of texts || []) {
        const clean = String(text || "").trim();
        if (!clean) continue;
        try {
          await fetchCloudAudio(clean);
        } catch (_) {
          return; // quota/network: stop, tap-time retry will handle it
        }
        await sleep(1200);
      }
    },
  };

  document.addEventListener("tadabbur:translation-voice", (event) => {
    const action = event.detail?.action;
    if (action === "on") window.TadabburTranslationVoice.enable();
    if (action === "off") window.TadabburTranslationVoice.disable();
  });
})();
