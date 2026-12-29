
/* تدبر القرآن — سیستم پویا برای درس حفظ تمام سوره‌ها و ۳۰ سپاره
   ترجمهٔ نوشته‌شدهٔ دری بدخشانی (QuranEnc) زیر هر آیه؛
   در حالت آزمون/پنهان‌کردن، ترجمه هم پنهان می‌شود.
   قسیم 2026-12-27: صدای بخش حفظ قرآن از سه قاری است
   (العفاسی، عبدالباسط، الحصری)؛ در بقیهٔ برنامه تنها قاری
   استاد برکت‌الله سلیم است و تلاوت ایشان با ترجمهٔ دری
   به شکل فایل‌های سپاره‌ای در بخش خودشان پخش می‌شود. */
(() => {
  "use strict";
  const root = document.getElementById("memorize");
  if (!root) return;

  const API = "https://api.alquran.cloud/v1";
  const $ = id => document.getElementById(id);
  const RECITERS = [
    { edition: "ar.alafasy", name: "مشاری العفاسی" },
    { edition: "ar.abdulbasitmurattal", name: "استاد عبدالباسط عبدالصمد" },
    { edition: "ar.husary", name: "استاد محمود خلیل الحصری" }
  ];
  let verses = [], counts = {}, hidden = new Set();
  let queue = null;        // {audio, urls, index, onDone, highlight}
  let lowerAudio = null;   // {surah, edition, urls} preloaded for lower card
  let lessonKey = "";

  function storedReciter() {
    try {
      const saved = localStorage.getItem("tadabbur-memorize-reciter");
      if (RECITERS.some(r => r.edition === saved)) return saved;
    } catch (_) {}
    return RECITERS[0].edition;
  }
  function reciterName(edition) {
    const found = RECITERS.find(r => r.edition === edition);
    return found ? found.name : edition;
  }
  function reciterOptions(selected) {
    return RECITERS.map(r =>
      `<option value="${r.edition}"${r.edition === selected ? " selected" : ""}>${r.name}</option>`
    ).join("");
  }

  function showDari() {
    if (window.tadabburDariTranslation) return window.tadabburDariTranslation.isShown();
    const box = $("memShowDari");
    return box ? box.checked : true;
  }

  const allSurahPanel = document.getElementById("allSurahMemorize");
  if (allSurahPanel) allSurahPanel.remove();
  root.innerHTML = `
    <div class="panel">
      <h2 style="color:var(--gold)">🎓 استاد حفظ القرآن</h2>
      <p>تمام قرآن را از راه سوره‌ها یا ۳۰ سپاره انتخاب کن و درس حفظ بساز.</p>
      <p class="muted">در بخش حفظ قرآن، صدا از سه قاری است: مشاری العفاسی، استاد عبدالباسط عبدالصمد و استاد محمود خلیل الحصری. تلاوت استاد برکت‌الله سلیم با ترجمهٔ دری به شکل فایل‌های سپاره‌ای در بخش خودشان پخش می‌شود.</p>
      <div class="selectors">
        <select id="memMode" aria-label="انتخاب سوره یا سپاره"><option value="surah">انتخاب سوره</option><option value="juz">انتخاب سپاره</option></select>
        <select id="memSource" aria-label="سوره یا سپاره"></select>
        <input id="memStart" type="number" min="1" value="1" aria-label="از شماره آیه">
        <input id="memEnd" type="number" min="1" value="5" aria-label="تا شماره آیه">
        <select id="memReciter" aria-label="قاری بخش حفظ">${reciterOptions(storedReciter())}</select>
      </div>
      <p id="memHint" class="muted">شماره آغاز و پایان آیه را وارد کن.</p>
      <div class="dari-translation-tools">
        <label class="dari-toggle"><input type="checkbox" id="memShowDari" class="dari-translation-toggle" checked> نمایش ترجمهٔ دری</label>
        <span class="muted">ترجمهٔ دری بدخشانی — QuranEnc</span>
      </div>
      <div class="tools">
        <button id="memLoad" class="primary">ساخت درس</button>
        <button id="memPlay" class="primary">پخش درس ▶</button>
        <button id="memStop" hidden>توقف</button>
      </div>
      <audio id="memAudio" controls preload="none" playsinline hidden style="width:100%;margin-top:8px"></audio>
      <p id="memStatus" class="status" role="status">در حال بارگذاری سوره‌ها…</p>
    </div>
    <div class="panel" id="memLesson" hidden>
      <div class="tools" style="justify-content:space-between">
        <strong id="memTitle" style="color:var(--gold)">درس حفظ</strong>
        <span id="memProgress" class="muted"></span>
      </div>
      <div class="tools">
        <button id="memQuiz" class="primary">🧠 پنهان‌کردن آیات برای آزمون</button>
        <button id="memReveal">نمایش همه آیات</button>
      </div>
      <div id="memVerses"></div>
      <div class="panel">
        <h3 style="color:var(--gold)">⭐ پیشرفت شاگرد</h3>
        <p id="memScore">تکرارها: ۰</p>
        <button id="memFinish" class="primary">ثبت پیشرفت این درس</button>
        <p id="memSaved" class="status">پیشرفت پس از پایان تمرین در همین دستگاه ثبت می‌شود.</p>
      </div>
    </div>`;
  if (allSurahPanel) root.append(allSurahPanel);

  const mode = $("memMode"), source = $("memSource"), reciter = $("memReciter");
  const memAudio = $("memAudio");

  /* ---- lower «حفظ قرآن کریم» card: three-reciter surah playback ---- */
  let lower = null;
  if (allSurahPanel) {
    const box = document.createElement("div");
    box.innerHTML = `
      <div class="selectors">
        <select id="memLowerReciter" aria-label="قاری بخش حفظ">${reciterOptions(storedReciter())}</select>
      </div>
      <div class="tools">
        <button id="memLowerPlay" class="primary" type="button">پخش سوره ▶</button>
        <button id="memLowerStop" type="button" hidden>توقف</button>
      </div>
      <audio id="memLowerAudio" controls preload="none" playsinline hidden style="width:100%;margin-top:8px"></audio>
      <p id="memLowerStatus" class="status" role="status"></p>`;
    const ayahsBox = allSurahPanel.querySelector("#allSurahAyahs");
    if (ayahsBox) allSurahPanel.insertBefore(box, ayahsBox);
    else allSurahPanel.append(box);
    lower = {
      select: $("memorizeSurah"),
      reciter: $("memLowerReciter"),
      audio: $("memLowerAudio"),
      status: $("memLowerStatus")
    };
    if (window.TadabburAudio) {
      window.TadabburAudio.register(lower.audio, () => onMemSuperseded(lower.audio));
    }
  }

  async function getData(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("خطای دریافت اطلاعات: " + response.status);
    const json = await response.json();
    if (json.code && json.code !== 200) throw new Error(json.status || "داده دریافت نشد");
    return json.data ?? json;
  }

  function stopQueue(silent) {
    if (queue) {
      const audio = queue.audio;
      queue = null;
      try { audio.pause(); } catch (_) {}
      if (window.TadabburAudio) window.TadabburAudio.markStopped(audio);
      audio.hidden = true;
      clearHighlight();
    }
    syncMemControls();
    if (!silent) $("memStatus").textContent = "پخش درس متوقف شد.";
  }
  function clearHighlight() {
    root.querySelectorAll("#memVerses .ayah").forEach(card => {
      card.style.outline = "";
    });
  }
  function syncMemControls() {
    const upper = $("memStop"), lowerBtn = $("memLowerStop");
    if (upper) upper.hidden = !(queue && queue.audio === memAudio);
    if (lowerBtn) lowerBtn.hidden = !(lower && queue && queue.audio === lower.audio);
  }
  /* Another sound starting stops the memorize queue and resets UI. */
  function onMemSuperseded(which) {
    const wasQueue = queue && queue.audio === which;
    if (wasQueue) stopQueue(true);
    try { which.pause(); } catch (_) {}
    which.hidden = true;
    syncMemControls();
    if (which === memAudio) $("memStatus").textContent = "پخش درس متوقف شد؛ صدای دیگر پخش می‌شود.";
    else if (lower) lower.status.textContent = "پخش سوره متوقف شد؛ صدای دیگر پخش می‌شود.";
  }
  if (window.TadabburAudio) {
    window.TadabburAudio.register(memAudio, () => onMemSuperseded(memAudio));
  }
  function stopLowerForSelection(message) {
    if (!lower) return;
    if (queue && queue.audio === lower.audio) stopQueue(true);
    try { lower.audio.pause(); } catch (_) {}
    try { lower.audio.currentTime = 0; } catch (_) {}
    if (window.TadabburAudio) window.TadabburAudio.markStopped(lower.audio);
    lower.audio.hidden = true;
    syncMemControls();
    if (message) lower.status.textContent = message;
  }
  function highlight(index) {
    clearHighlight();
    const card = root.querySelectorAll("#memVerses .ayah")[index];
    if (card) card.style.outline = "2px solid var(--gold)";
  }

  /* Play a list of ayah audio URLs in order on one element.
     Called synchronously from the tap so iOS allows playback. */
  function playUrls(audio, urls, statusEl, label, highlightIndex) {
    if (!urls.length) {
      statusEl.textContent = "فایل صوتی این درس دریافت نشد؛ دوباره «ساخت درس» را لمس کن.";
      return;
    }
    stopQueue(true);
    if (window.TadabburAudio) {
      window.TadabburAudio.stopOthers(audio);
      window.TadabburAudio.clearStopped(audio);
    }
    queue = { audio, urls, index: 0 };
    audio.hidden = false;
    syncMemControls();
    const step = () => {
      if (!queue || queue.audio !== audio) return;
      if (queue.index >= urls.length) {
        queue = null;
        clearHighlight();
        audio.hidden = true;
        syncMemControls();
        statusEl.textContent = label + " تمام شد؛ برای شنیدن دوباره، دکمهٔ پخش را لمس کن.";
        return;
      }
      if (highlightIndex) highlight(queue.index);
      audio.src = urls[queue.index];
      statusEl.textContent = label + " — آیهٔ " + (queue.index + 1) + " از " + urls.length +
        " با صدای " + reciterName(reciter.value) + "…";
      const played = audio.play();
      if (played && played.catch) {
        played.catch(() => {
          if (queue && queue.audio === audio) queue = null;
          audio.hidden = true;
          syncMemControls();
          statusEl.textContent = "پخش شروع نشد؛ دکمهٔ پخش را دوباره لمس کن.";
        });
      }
    };
    audio.onended = () => {
      if (!queue || queue.audio !== audio) return;
      queue.index += 1;
      step();
    };
    audio.onerror = () => {
      if (!queue || queue.audio !== audio) return;
      queue.index += 1;
      if (queue.index < urls.length) step();
      else {
        queue = null;
        audio.hidden = true;
        syncMemControls();
        statusEl.textContent = "فایل صوتی دریافت نشد؛ اتصال اینترنت را بررسی کن.";
      }
    };
    step();
  }

  async function fillSources() {
    source.replaceChildren();
    const total = mode.value === "surah" ? 114 : 30;
    if (mode.value === "surah") {
      try {
        const surahs = await getData(API + "/surah");
        surahs.forEach(s => addOption(s.number, s.number + " ـ " + s.name));
      } catch {
        for (let i = 1; i <= total; i++) addOption(i, "سوره " + i);
      }
    } else {
      for (let i = 1; i <= total; i++) addOption(i, "سپاره " + i);
    }
    updateHint();
  }

  function addOption(value, label) {
    const o = document.createElement("option");
    o.value = value;
    o.textContent = label;
    source.append(o);
  }

  function updateHint() {
    $("memHint").textContent = mode.value === "surah"
      ? "شماره آیه آغاز و پایان را در همین سوره وارد کن."
      : "برای سپاره، شماره آیه آغاز و پایان همان سپاره را وارد کن.";
  }

  async function loadLesson() {
    const number = Number(source.value);
    const first = Number($("memStart").value);
    const last = Number($("memEnd").value);
    const edition = reciter.value;

    if (!number || !Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last < first) {
      $("memStatus").textContent = "شماره آغاز و پایان را درست وارد کن.";
      return;
    }

    const key = [mode.value, number, first, last, edition].join(":");
    lessonKey = key;
    $("memLoad").disabled = true;
    $("memStatus").textContent = "در حال دریافت آیات...";

    try {
      const isSurah = mode.value === "surah";
      const base = API + (isSurah ? "/surah/" + number : "/juz/" + number);
      const [textData, audioData] = await Promise.all([
        getData(base + "/quran-uthmani"),
        getData(base + "/" + edition).catch(() => null)
      ]);
      if (lessonKey !== key) return; // a newer selection superseded this load
      const all = textData.ayahs || [];
      const audioByGlobal = new Map();
      (audioData?.ayahs || []).forEach(a => {
        if (a.audio) audioByGlobal.set(Number(a.number), a.audio);
      });

      const chosen = all.filter((a, i) => {
        const position = isSurah ? Number(a.numberInSurah) : i + 1;
        return position >= first && position <= last;
      });

      if (!chosen.length) throw new Error("در این محدوده آیه‌ای پیدا نشد.");

      /* Written Dari translation (Badakhshani, QuranEnc) for every
         surah in the lesson — a سپاره lesson can span several surahs.
         Failure never breaks the Arabic lesson. */
      const dariMaps = new Map();
      let dariNote = "";
      const surahNumbers = [...new Set(chosen.map(a => Number(a.surah?.number || number)))];
      const dariResults = await Promise.allSettled(surahNumbers.map(sn =>
        window.tadabburDariTranslation
          ? window.tadabburDariTranslation.fetchSurah(sn)
          : Promise.reject(new Error("ترجمه در دسترس نیست"))
      ));
      if (lessonKey !== key) return;
      dariResults.forEach((result, i) => {
        if (result.status === "fulfilled") dariMaps.set(surahNumbers[i], result.value);
        else dariNote = " ترجمهٔ دری دریافت نشد؛ متن عربی نمایش داده شد.";
      });

      verses = chosen.map(a => {
        const sn = Number(a.surah?.number || number);
        return {
          global: Number(a.number),
          n: Number(a.numberInSurah),
          surah: sn,
          surahName: a.surah?.name || "سوره " + sn,
          arabic: a.text,
          translation: dariMaps.get(sn)?.get(Number(a.numberInSurah)) || "",
          audio: audioByGlobal.get(Number(a.number)) || ""
        };
      });

      counts = {};
      hidden.clear();
      render();

      $("memLesson").hidden = false;
      $("memTitle").textContent = (isSurah ? "درس سوره " : "درس سپاره ") + number +
        " · " + reciterName(edition);
      $("memStatus").textContent = "درس آماده است؛ " + verses.length +
        " آیه دریافت شد. برای شنیدن، «پخش درس» را لمس کن." + dariNote;
    } catch (e) {
      if (lessonKey === key) {
        $("memStatus").textContent = "درس بارگذاری نشد: " + e.message;
      }
    } finally {
      $("memLoad").disabled = false;
    }
  }

  function render() {
    const box = $("memVerses");
    box.replaceChildren();

    verses.forEach((v, i) => {
      const card = document.createElement("article");
      card.className = "ayah";

      const top = document.createElement("div");
      top.className = "ayah-top";

      const label = document.createElement("span");
      label.textContent = v.surahName + " · آیه " + v.n;

      const count = document.createElement("span");
      count.textContent = "تکرار: " + (counts[i] || 0);
      top.append(label, count);

      const ar = document.createElement("p");
      ar.className = "arabic";
      ar.textContent = v.arabic;
      ar.hidden = hidden.has(i);

      const tr = document.createElement("p");
      tr.className = "translation";
      tr.textContent = v.translation || "";
      /* Quiz/hide mode must hide the translation too, or the answer leaks. */
      tr.hidden = hidden.has(i) || !showDari() || !v.translation;

      const actions = document.createElement("div");
      actions.className = "actions";

      const playOne = document.createElement("button");
      playOne.textContent = "▶ پخش آیه";
      playOne.onclick = () => {
        if (!v.audio) {
          $("memStatus").textContent = "فایل صوتی این آیه دریافت نشد؛ «ساخت درس» را دوباره لمس کن.";
          return;
        }
        playUrls(memAudio, [v.audio], $("memStatus"), "پخش آیه", false);
        highlight(i);
      };

      const repeat = document.createElement("button");
      repeat.className = "primary";
      repeat.textContent = "تکرار آیه";
      repeat.onclick = () => {
        counts[i] = (counts[i] || 0) + 1;
        count.textContent = "تکرار: " + counts[i];
        updateScore();
      };

      const toggle = document.createElement("button");
      toggle.textContent = hidden.has(i) ? "نمایش آیه" : "پنهان‌کردن آیه";
      toggle.onclick = () => {
        if (hidden.has(i)) hidden.delete(i);
        else hidden.add(i);
        ar.hidden = hidden.has(i);
        tr.hidden = hidden.has(i) || !showDari() || !v.translation;
        toggle.textContent = hidden.has(i) ? "نمایش آیه" : "پنهان‌کردن آیه";
      };

      actions.append(playOne, repeat, toggle);
      card.append(top, ar, tr, actions);
      box.append(card);
    });

    $("memProgress").textContent = verses.length + " آیه در این درس";
    updateScore();
  }

  function updateScore() {
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    $("memScore").textContent =
      "مجموع تکرارها: " + total +
      " · آیات تمرین‌شده: " + Object.keys(counts).length;
  }

  /* ---- lower card audio preload (so the play tap starts at once) ---- */
  async function preloadLower() {
    if (!lower || !lower.select) return;
    const surah = Number(lower.select.value);
    const edition = lower.reciter.value;
    if (!surah) return;
    if (lowerAudio && lowerAudio.surah === surah && lowerAudio.edition === edition) return;
    try {
      const data = await getData(API + "/surah/" + surah + "/" + edition);
      const urls = (data.ayahs || []).map(a => a.audio).filter(Boolean);
      if (urls.length) lowerAudio = { surah, edition, urls };
    } catch (_) { /* play tap will retry and report */ }
  }

  function syncReciter(edition, fromLower) {
    reciter.value = edition;
    if (lower) lower.reciter.value = edition;
    try { localStorage.setItem("tadabbur-memorize-reciter", edition); } catch (_) {}
    stopQueue(true);
    stopLowerForSelection("قاری تازه انتخاب شد؛ برای شنیدن «پخش سوره» را لمس کن.");
    lowerAudio = null;
    loadLesson();
    preloadLower();
  }

  mode.addEventListener("change", async () => {
    stopQueue(true);
    await fillSources();
    loadLesson();
  });
  source.addEventListener("change", () => {
    stopQueue(true);
    $("memStatus").textContent = "درس تازه آماده است؛ برای شنیدن «پخش درس» را لمس کن.";
    loadLesson();
  });
  const rangeChanged = () => {
    if (queue && queue.audio === memAudio) {
      stopQueue(true);
      $("memStatus").textContent = "درس تازه آماده است؛ برای شنیدن «پخش درس» را لمس کن.";
    }
    loadLesson();
  };
  $("memStart").addEventListener("change", rangeChanged);
  $("memEnd").addEventListener("change", rangeChanged);
  reciter.addEventListener("change", () => syncReciter(reciter.value, false));
  $("memLoad").addEventListener("click", loadLesson);
  $("memPlay").addEventListener("click", () => {
    const urls = verses.map(v => v.audio).filter(Boolean);
    if (!verses.length || !urls.length) {
      $("memStatus").textContent = "درس در حال آماده‌شدن است؛ چند لحظه بعد «پخش درس» را دوباره لمس کن.";
      loadLesson();
      return;
    }
    playUrls(memAudio, urls, $("memStatus"), "پخش درس", true);
  });
  $("memStop").addEventListener("click", () => stopQueue(false));

  if (lower) {
    lower.reciter.addEventListener("change", () => syncReciter(lower.reciter.value, true));
    if (lower.select) {
      lower.select.addEventListener("change", () => {
        lowerAudio = null;
        stopLowerForSelection("سورهٔ تازه آماده است؛ برای شنیدن «پخش سوره» را لمس کن.");
        preloadLower();
      });
    }
    $("memLowerPlay").addEventListener("click", () => {
      const surah = Number(lower.select?.value);
      if (!surah) {
        lower.status.textContent = "اول یک سوره انتخاب کن.";
        return;
      }
      if (lowerAudio && lowerAudio.surah === surah && lowerAudio.edition === lower.reciter.value) {
        playUrls(lower.audio, lowerAudio.urls, lower.status, "پخش سوره", false);
        return;
      }
      lower.status.textContent = "در حال دریافت صدای سوره…";
      preloadLower().then(() => {
        if (lowerAudio && lowerAudio.surah === surah) {
          playUrls(lower.audio, lowerAudio.urls, lower.status, "پخش سوره", false);
        } else {
          lower.status.textContent = "صدای سوره دریافت نشد؛ اتصال اینترنت را بررسی کن و دوباره لمس کن.";
        }
      });
    });
    $("memLowerStop").addEventListener("click", () => {
      stopLowerForSelection("پخش سوره متوقف شد؛ برای شنیدن دوباره «پخش سوره» را لمس کن.");
    });
    /* The inline script populates #memorizeSurah after this file runs;
       wait for its value, then preload that surah's audio. */
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if ((lower.select && Number(lower.select.value)) || tries > 20) {
        clearInterval(timer);
        preloadLower();
      }
    }, 500);
  }

  $("memQuiz").addEventListener("click", () => {
    if (hidden.size) hidden.clear();
    else verses.forEach((_, i) => hidden.add(i));
    render();
    $("memStatus").textContent = hidden.size
      ? "آیات پنهان شدند؛ آن‌ها را از حفظ بخوان."
      : "همه آیات نمایش داده شدند.";
  });

  $("memReveal").addEventListener("click", () => {
    hidden.clear();
    render();
  });

  $("memFinish").addEventListener("click", () => {
    const key = "tadabbur-memorize-" + mode.value + "-" +
      source.value + "-" + $("memStart").value + "-" + $("memEnd").value;
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const record = {
      date: new Date().toISOString(),
      repetitions: total,
      practicedAyahs: Object.keys(counts).length,
      totalAyahs: verses.length
    };
    localStorage.setItem(key, JSON.stringify(record));
    $("memSaved").textContent =
      "پیشرفت ثبت شد: " + record.practicedAyahs +
      " از " + record.totalAyahs + " آیه تمرین شد؛ " +
      total + " تکرار.";
  });

  const memShowDari = $("memShowDari");
  if (memShowDari) {
    memShowDari.checked = showDari();
    memShowDari.addEventListener("change", () => {
      if (window.tadabburDariTranslation) {
        window.tadabburDariTranslation.setShown(memShowDari.checked);
      }
      render();
    });
  }
  document.addEventListener("tadabbur-dari-translation-toggle", () => {
    if (memShowDari) memShowDari.checked = showDari();
    if (verses.length) render();
  });

  /* Auto-load the default lesson (الفاتحة، آیات ۱ تا ۵) so the
     memorize page is never empty like قسیم's screenshot. */
  fillSources().then(loadLesson);
})();
