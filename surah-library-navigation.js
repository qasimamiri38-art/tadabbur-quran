/* Tadabbur Quran — YouTube-style Surah Library
   Keeps the existing Quran text, translations, and recitation engine untouched.
   Each surah opens in its own player view; Back returns to the 114-surah library. */
(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);

  function installSurahLibrary() {
    const section = byId("videos");
    const wrap = section?.querySelector(".qv-wrap");
    const stage = wrap?.querySelector(".qv-stage");
    const select = byId("qvSurah");
    const audio = byId("qvAudio");
    if (!section || !wrap || !stage || !select) return false;
    if (byId("qvSurahLibrary")) return true;
    if (!select.options.length) return false;

    const library = document.createElement("section");
    library.id = "qvSurahLibrary";
    library.className = "qv-surah-library";
    library.setAttribute("aria-label", "فهرست سوره‌های قرآن کریم");
    library.innerHTML = `
      <header class="qv-library-heading">
        <p>تدبّر القرآن</p>
        <h2>فهرست سوره‌های قرآن کریم</h2>
        <span>یک سوره را انتخاب کنید تا صفحهٔ اختصاصی تلاوت آن باز شود.</span>
        <label class="qv-library-search">
          <span>جستجوی سوره</span>
          <input id="qvSurahSearch" type="search" placeholder="نام یا شمارهٔ سوره…" autocomplete="off">
        </label>
      </header>
      <div id="qvSurahCards" class="qv-surah-grid"></div>
      <p id="qvSurahEmpty" class="qv-library-empty" hidden>سوره‌ای با این نام پیدا نشد.</p>
    `;

    const back = document.createElement("button");
    back.type = "button";
    back.id = "qvBackToSurahs";
    back.className = "qv-back-to-surahs";
    back.textContent = "← بازگشت به فهرست سوره‌ها";
    back.setAttribute("aria-label", "بازگشت به فهرست ۱۱۴ سوره");

    wrap.insertBefore(library, stage);
    wrap.insertBefore(back, stage);
    stage.hidden = true;
    back.hidden = true;

    const cards = byId("qvSurahCards");
    const search = byId("qvSurahSearch");
    const empty = byId("qvSurahEmpty");
    const entries = Array.from(select.options).map((option, index) => ({
      number: Number(option.value),
      label: option.textContent.replace(/^\s*\d+\s*[·.-]?\s*/, "").trim(),
      option
    })).filter(item => item.number >= 1 && item.number <= 114);

    entries.forEach(item => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "qv-surah-card";
      card.dataset.number = String(item.number);
      card.dataset.search = (item.number + " " + item.label).toLocaleLowerCase();
      const number = document.createElement("span");
      number.className = "qv-surah-card-number";
      number.textContent = String(item.number).padStart(3, "0");
      const name = document.createElement("strong");
      name.className = "qv-surah-card-name";
      name.textContent = item.label;
      const action = document.createElement("span");
      action.className = "qv-surah-card-action";
      action.textContent = "بازکردن سوره ←";
      card.append(number, name, action);
      card.addEventListener("click", () => openSurah(item.number, true));
      cards.appendChild(card);
    });

    function openSurah(number, pushHistory) {
      const target = entries.find(item => item.number === Number(number));
      if (!target) return;
      select.value = String(target.number);
      select.dispatchEvent(new Event("change", { bubbles: true }));
      library.hidden = true;
      stage.hidden = false;
      back.hidden = false;
      section.dataset.activeSurah = String(target.number);
      if (pushHistory) {
        const nextUrl = location.pathname + location.search + "#videos/surah/" + target.number;
        history.pushState({ tadabburSurah: target.number }, "", nextUrl);
      }
      stage.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function showLibrary(pushHistory) {
      audio?.pause();
      stage.hidden = true;
      back.hidden = true;
      library.hidden = false;
      delete section.dataset.activeSurah;
      if (pushHistory) {
        const nextUrl = location.pathname + location.search + "#videos";
        history.pushState({ tadabburSurah: null }, "", nextUrl);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    back.addEventListener("click", () => showLibrary(true));
    search.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.querySelectorAll(".qv-surah-card").forEach(card => {
        const match = !query || card.dataset.search.includes(query);
        card.hidden = !match;
        if (match) visible++;
      });
      empty.hidden = visible !== 0;
    });

    window.addEventListener("popstate", () => {
      const match = location.hash.match(/^#videos\/surah\/(\d+)$/);
      if (match) openSurah(Number(match[1]), false);
      else showLibrary(false);
    });

    const initial = location.hash.match(/^#videos\/surah\/(\d+)$/);
    if (initial) openSurah(Number(initial[1]), false);
    else {
      library.hidden = false;
      stage.hidden = true;
      back.hidden = true;
    }

    return true;
  }

  const style = document.createElement("style");
  style.id = "qv-surah-library-styles";
  style.textContent = `
    #videos .qv-surah-library{max-width:1500px;margin:18px auto 34px;padding:clamp(14px,3vw,28px);border:1px solid rgba(216,182,107,.55);border-radius:24px;background:linear-gradient(145deg,rgba(9,22,39,.88),rgba(8,19,30,.94));box-shadow:0 16px 44px rgba(0,0,0,.24)}
    #videos .qv-library-heading{text-align:center;margin:0 auto 22px}
    #videos .qv-library-heading>p{margin:0;color:#d8b66b;font-family:"Amiri Quran",serif;font-size:24px}
    #videos .qv-library-heading h2{margin:4px 0 8px;color:#f4d58d;font:clamp(27px,4vw,42px)/1.5 "Amiri Quran",serif}
    #videos .qv-library-heading>span{color:#e7dfcf;line-height:1.9}
    #videos .qv-library-search{display:flex;align-items:center;gap:12px;max-width:620px;margin:20px auto 0;text-align:right;color:#f1d48f}
    #videos .qv-library-search input{width:100%;min-width:0;min-height:48px;background:rgba(4,13,25,.8);border:1px solid rgba(216,182,107,.5);border-radius:13px;color:#fff4dd}
    #videos .qv-surah-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
    #videos .qv-surah-card{display:grid;grid-template-columns:48px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;gap:5px 12px;min-width:0;min-height:92px;padding:13px;text-align:right;border:1px solid rgba(216,182,107,.35);border-radius:15px;background:linear-gradient(145deg,rgba(25,42,62,.9),rgba(9,21,35,.94));color:#fff1d4}
    #videos .qv-surah-card:hover,#videos .qv-surah-card:focus-visible{border-color:#f0cf82;background:linear-gradient(145deg,rgba(61,53,39,.92),rgba(12,25,38,.96));outline:2px solid rgba(240,207,130,.3);outline-offset:2px}
    #videos .qv-surah-card-number{grid-row:1/3;display:grid;place-items:center;width:44px;height:44px;border:1px solid rgba(216,182,107,.55);border-radius:50%;color:#f0cf82;font-size:13px;font-variant-numeric:tabular-nums;direction:ltr}
    #videos .qv-surah-card-name{min-width:0;overflow-wrap:anywhere;color:#f8e8c7;font:20px/1.5 "Amiri Quran",serif}
    #videos .qv-surah-card-action{color:#c9b98f;font-size:11px}
    #videos .qv-library-empty{text-align:center;color:#e9d9b8;padding:20px}
    #videos .qv-back-to-surahs{display:block;margin:10px 0 12px;min-height:44px;padding:9px 16px;border:1px solid rgba(216,182,107,.65);border-radius:12px;background:rgba(7,19,32,.9);color:#f3d58f;font:inherit}
    #videos .qv-surah-library[hidden],#videos .qv-stage[hidden],#videos .qv-back-to-surahs[hidden]{display:none!important}
    @media(max-width:1000px){#videos .qv-surah-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:680px){#videos .qv-surah-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#videos .qv-surah-card{min-height:82px;padding:10px;grid-template-columns:38px minmax(0,1fr);gap:4px 8px}#videos .qv-surah-card-number{width:36px;height:36px;font-size:11px}#videos .qv-surah-card-name{font-size:18px}#videos .qv-library-search{display:block}#videos .qv-library-search span{display:block;margin-bottom:6px}}
    @media(max-width:360px){#videos .qv-surah-grid{grid-template-columns:1fr}}
    @media(orientation:landscape) and (min-width:680px){#videos .qv-surah-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
    @media(prefers-reduced-motion:no-preference){#videos .qv-surah-card{transition:background .18s,border-color .18s,transform .18s}#videos .qv-surah-card:active{transform:scale(.985)}}
  `;
  document.head.appendChild(style);

  if (!installSurahLibrary()) {
    const select = byId("qvSurah");
    if (select) {
      const observer = new MutationObserver(() => {
        if (installSurahLibrary()) observer.disconnect();
      });
      observer.observe(select, { childList: true });
    }
  }
})();
