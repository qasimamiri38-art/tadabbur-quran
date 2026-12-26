importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
const CACHE = "tadabbur-quran-v147";
const APP_SHELL = [
  "./",
  "./index.html",
  "./app-language.js?v=5",
  "./quran-assistant.js?v=33",
  "./quran-realtime.js?v=16",
  "./quran-translation-voice.js?v=17",
  "./dari-voice-guide.js?v=19",
  "./tv-display.js",
  "./tv-connect.js?v=11",
  "./tv-receiver.html",
  "./tv-cast-config.js",
  "./audio/guide/welcome-menu.b64",
  "./audio/guide/help-menu-1.b64",
  "./audio/guide/help-menu-2.b64",
  "./audio/guide/awake.b64",
  "./audio/guide/listening.b64",
  "./audio/guide/not-understood.b64",
  "./audio/guide/reciter-alafasy.b64",
  "./audio/guide/reciter-abdulbasit.b64",
  "./audio/guide/reciter-husary.b64",
  "./audio/guide/paused.b64",
  "./audio/guide/resumed.b64",
  "./audio/guide/next-ayah.b64",
  "./audio/guide/previous-ayah.b64",
  "./audio/guide/unsupported.b64",
  "./audio/guide/no-surah-list.b64",
  "./audio/guide/reciter-missing.b64",
  "./audio/guide/assistant-opened.b64",
  "./audio/guide/translation-not-ready.b64",
  "./audio/guide/mic-denied.b64",
  "./audio/guide/open-in-safari.b64",
  "./manifest.webmanifest",
  "./icon-512.png",
  "./hero-quran.png",
  "./hero-quran-new.jpg",
  "./a_serene_richly_detailed_golden_sunset_outdoor_s.png?v=20261209-home-sharp-3",
  "./tadabbur-home.webp?v=20261213-greenbelt",
  "./presence-counter.js?v=4",
  "./qari-audio-fix.js",
  "./prayer-auto-setup.js",
  "./qari-list-design.js",
  "./short-adhan-playback.js?v=20261212-adhan-fix-1",
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      /* Keep the persistent Dari voice audio cache: deleting it on
       * every SW update (the old behaviour) emptied the prewarmed
       * guide clips, one reason PR #33 did not help on the phone. */
      .then(keys => Promise.all(keys.filter(key => key !== CACHE && key !== "tadabbur-dari-voice-audio-v1").map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isAppRequest = url.origin === self.location.origin;
  const isQuranApi = url.origin === "https://api.alquran.cloud";
  const isQuranFont = url.origin === "https://verses.quran.foundation" && url.pathname.endsWith(".woff2");
  const isAudioFile = (
    url.hostname === "raw.githubusercontent.com" ||
    url.hostname === "konyacami.com" ||
    url.hostname === "cdn.islamic.network" ||
    url.hostname === "cdn.mp3quran.net" ||
    url.hostname.endsWith(".mp3quran.net") ||
    url.hostname === "everyayah.com"
    // bayyinat.org is deliberately NOT intercepted: it sends no CORS
    // headers, so service-worker range responses for its Juz MP3s are
    // opaque and iOS Safari refuses to play them ("Error"). Letting the
    // browser fetch those files directly plays them normally; they are
    // simply not cached for offline use.
  ) && url.pathname.toLowerCase().endsWith(".mp3");
  if (!isAppRequest && !isQuranApi && !isQuranFont && !isAudioFile) return;

  if (isAudioFile) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(url.href);
      if (cached) {
        // iOS Safari may request media in byte ranges. A saved complete MP3
        // must be able to answer those requests while the device is offline.
        const range = request.headers.get("range");
        if (!range) return cached;
        const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
        if (!match) return cached;
        const bytes = await cached.arrayBuffer();
        const total = bytes.byteLength;
        let start = match[1] ? Number(match[1]) : 0;
        let end = match[2] ? Number(match[2]) : total - 1;
        if (!match[1] && match[2]) {
          const suffixLength = Number(match[2]);
          start = Math.max(0, total - suffixLength);
          end = total - 1;
        }
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
            start < 0 || start >= total || end < start) {
          return new Response(null, {
            status: 416,
            headers: { "Content-Range": "bytes */" + total }
          });
        }
        end = Math.min(end, total - 1);
        const headers = new Headers(cached.headers);
        headers.set("Accept-Ranges", "bytes");
        headers.set("Content-Range", "bytes " + start + "-" + end + "/" + total);
        headers.set("Content-Length", String(end - start + 1));
        return new Response(bytes.slice(start, end + 1), {
          status: 206,
          statusText: "Partial Content",
          headers
        });
      }
      try {
        const response = await fetch(request);
        // Only complete files (200) are safe to store as offline media.
        // Caching is best-effort: a cache failure must never break playback.
        if (response.ok && response.status === 200) {
          try { await cache.put(url.href, response.clone()); } catch {}
        }
        return response;
      } catch {
        return Response.error();
      }
    })());
    return;
  }

  if (isQuranApi || isQuranFont) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (isQuranFont) return Response.error();
        return new Response(JSON.stringify({
          code: 503,
          status: "offline",
          message: "این داده در حالت آفلاین در دسترس نیست. اتصال اینترنت را بررسی کنید."
        }), { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && request.destination !== "document") {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
      return Response.error();
    }
  })());
});
