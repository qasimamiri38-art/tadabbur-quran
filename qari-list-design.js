
/* تدبر القرآن — طراحی جدید کتابخانه تلاوت */
(function () {
  "use strict";

  function installGallery() {
    const section = document.getElementById("reciters");
    if (!section || section.dataset.galleryDesignReady === "yes") return;
    section.dataset.galleryDesignReady = "yes";

    const style = document.createElement("style");
    style.textContent = `
      #reciters { direction:rtl; }

      #reciters .reciter-library {
        padding:10px 0 26px;
        color:var(--ink,#f5eddd);
      }

      #reciters .reciter-library-head {
        text-align:center;
        padding:22px 18px;
        margin:8px 0 20px;
        border:1px solid var(--gold,#d8b66b);
        border-radius:20px;
        background:linear-gradient(135deg,#123b2b,#17211b);
      }

      #reciters .reciter-library-head h2 {
        color:var(--gold,#d8b66b)!important;
        font-size:25px;
        margin:0 0 8px;
      }

      #reciters .reciter-library-head p {
        color:#e4dccb;
        line-height:1.9;
        margin:0;
      }

      #reciters .quran-gallery-banner {
        display:grid;
        grid-template-columns:minmax(180px,.9fr) 1.1fr;
        align-items:center;
        gap:20px;
        margin:0 0 22px;
        padding:16px;
        border:2px solid var(--gold,#d8b66b);
        border-radius:22px;
        background:linear-gradient(120deg,#0b2418,#183d2b);
      }

      #reciters .quran-gallery-banner img {
        display:block;
        width:100%;
        height:190px;
        object-fit:cover;
        border:1px solid var(--gold,#d8b66b);
        border-radius:15px;
      }

      #reciters .quran-gallery-banner h3 {
        color:var(--gold,#d8b66b);
        font-size:24px;
        margin:0 0 8px;
      }

      #reciters .quran-gallery-banner p {
        color:#e5dece;
        line-height:1.9;
        margin:0;
      }

      #reciters .reciter-grid {
        display:grid!important;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:18px!important;
        margin:0;
        background:transparent;
      }

      #reciters .reciter-card {
        display:flex!important;
        flex-direction:column;
        align-items:stretch;
        width:100%;
        min-width:0;
        padding:0!important;
        overflow:hidden;
        text-align:right!important;
        direction:rtl;
        border:1px solid var(--gold,#d8b66b)!important;
        border-radius:20px!important;
        background:linear-gradient(145deg,#172c21,#0d1b14)!important;
        color:var(--ink,#f5eddd)!important;
        box-shadow:0 8px 22px #0005!important;
      }

      #reciters .reciter-card.selected {
        border:2px solid #e5c477!important;
        box-shadow:0 0 0 2px #d8b66b33,0 10px 26px #0007!important;
      }

      #reciters .reciter-photo {
        display:block;
        position:relative;
        width:100%;
        height:260px;
        overflow:hidden;
        background:#183b2b;
      }

      #reciters .reciter-photo img {
        display:block;
        width:100%;
        height:100%;
        object-fit:cover;
        object-position:center 25%;
      }

      /* The HTML hidden attribute must win over the gallery's display:grid rule. */
      #reciters .reciter-fallback[hidden] {
        display:none!important;
      }

      #reciters .reciter-fallback {
        position:absolute;
        inset:0;
        display:grid;
        place-items:center;
        background:#183b2b;
        font-size:48px;
      }

      #reciters .reciter-index {
        position:absolute;
        top:12px;
        right:12px;
        display:grid;
        place-items:center;
        width:34px;
        height:34px;
        border:1px solid var(--gold,#d8b66b);
        border-radius:50%;
        background:#09170fe8;
        color:var(--gold,#d8b66b);
      }

      #reciters .reciter-card-body {
        display:flex;
        flex:1;
        flex-direction:column;
        gap:8px;
        padding:18px!important;
        text-align:right;
        direction:rtl;
      }

      #reciters .reciter-card h3 {
        color:var(--gold,#d8b66b)!important;
        font-size:19px!important;
        line-height:1.8;
        margin:0!important;
      }

      #reciters .reciter-card p {
        color:#d5d0c2!important;
        font-size:13px!important;
        line-height:1.8;
        margin:0!important;
      }

      #reciters .reciter-tap {
        display:block;
        margin-top:auto;
        padding:11px 14px;
        border:1px solid var(--gold,#d8b66b);
        border-radius:12px;
        background:linear-gradient(90deg,#17613f,#0d432c);
        color:#fff;
        text-align:center;
        font-weight:700;
      }

      #reciters .reciter-credit {
        color:#b8c9bc!important;
        font-size:10px!important;
        line-height:1.7;
      }

      #reciters .reciter-credit a {
        color:var(--gold,#d8b66b)!important;
      }

      #reciters .reciter-status,
      #reciters .reciter-player,
      #reciters .reciter-future {
        margin:18px 0 0;
        padding:17px;
        border:1px solid var(--gold,#d8b66b);
        border-radius:16px;
        background:linear-gradient(145deg,#142b20,#101b15);
        color:#e8e0ce;
        line-height:1.9;
      }

      #reciters .reciter-player h3,
      #reciters .reciter-future strong {
        color:var(--gold,#d8b66b);
      }

      #reciters .reciter-player audio {
        width:100%;
      }

      #reciters .reciter-library-note {
        color:#b8c1b7;
        font-size:11px;
        line-height:1.9;
      }

      #reciters .reciter-future {
        border-style:dashed;
        text-align:center;
      }

      #reciters .reciter-future strong {
        display:block;
        font-size:20px;
      }

      @media(max-width:700px) {
        html,body {
          width:100%;
          max-width:100%;
          overflow-x:hidden!important;
        }

        main {
          width:100%;
          max-width:100%;
          min-width:0;
          padding:12px!important;
        }

        #reciters .reciter-grid {
          grid-template-columns:1fr;
          gap:15px!important;
        }

        #reciters .reciter-photo {
          height:280px;
        }

        #reciters .quran-gallery-banner {
          grid-template-columns:1fr;
        }

        #reciters .quran-gallery-banner img {
          height:190px;
        }

        .ayah-content {
          grid-template-columns:minmax(0,1fr)!important;
          gap:8px!important;
        }

        .ayah-content .translation {
          border-right:0!important;
          border-top:1px solid var(--line)!important;
          padding:10px 0 0!important;
        }
      }
    `;

    // Premium emerald-and-gold reciter cards inspired by the approved concept.
    const premiumStyle = document.createElement("style");
    premiumStyle.id = "tadabbur-reciter-premium-cards";
    premiumStyle.textContent = `
      /* Clean, bright portrait cards: no badges or dark overlays on faces. */
      #reciters .reciter-grid {
        display:grid!important;
        grid-template-columns:repeat(2,minmax(0,1fr))!important;
        gap:18px!important;
      }
      #reciters .reciter-card {
        position:relative!important;
        display:block!important;
        aspect-ratio:.88/1;
        min-height:390px;
        padding:0!important;
        overflow:hidden!important;
        border:3px solid #d8ad3d!important;
        border-radius:30px!important;
        background:#031d18!important;
        box-shadow:0 8px 22px #0008,inset 0 0 0 1px #f6d77a55!important;
        isolation:isolate;
      }
      #reciters .reciter-card::before {
        content:""!important;
        position:absolute!important;
        z-index:4!important;
        inset:6px!important;
        border:1px solid #e8c86c!important;
        border-radius:24px!important;
        background:none!important;
        box-shadow:none!important;
        pointer-events:none!important;
      }
      #reciters .reciter-card::after {
        content:none!important;
        display:none!important;
      }
      #reciters .reciter-photo {
        position:absolute!important;
        inset:0 0 30% 0!important;
        width:100%!important;
        height:70%!important;
        overflow:hidden!important;
        background:#17382d!important;
        z-index:0!important;
      }
      #reciters .reciter-photo::before,
      #reciters .reciter-photo::after {
        content:none!important;
        display:none!important;
        background:none!important;
      }
      #reciters .reciter-photo img {
        display:block!important;
        width:100%!important;
        height:100%!important;
        object-fit:cover!important;
        object-position:center 18%!important;
        filter:none!important;
        opacity:1!important;
      }
      #reciters .reciter-fallback[hidden] { display:none!important; }
      #reciters .reciter-fallback:not([hidden]) {
        position:absolute;inset:0;z-index:1;
        display:grid;place-items:center;
        color:#f0d078;font-size:54px;
      }
      #reciters .reciter-index {
        position:absolute!important;
        z-index:6!important;
        top:13px!important;right:13px!important;
        width:42px!important;height:42px!important;
        display:grid!important;place-items:center!important;
        border:2px solid #f1d477!important;
        border-radius:50%!important;
        background:#031a16!important;
        color:#fff0ae!important;
        font-size:19px!important;
        box-shadow:0 2px 8px #0007!important;
      }
      #reciters .reciter-card-body {
        position:absolute!important;
        z-index:3!important;
        inset:auto 0 0 0!important;
        display:flex!important;
        flex-direction:column!important;
        align-items:center!important;
        justify-content:center!important;
        gap:5px!important;
        width:100%!important;
        min-height:32%!important;
        box-sizing:border-box!important;
        padding:12px 14px 14px!important;
        background:linear-gradient(180deg,#06251d 0%,#031a14 100%)!important;
        text-align:center!important;
        direction:rtl!important;
      }
      #reciters .reciter-card h3 {
        color:#fff!important;
        font-size:clamp(16px,2vw,24px)!important;
        font-weight:900!important;
        line-height:1.5!important;
        text-shadow:none!important;
        margin:0!important;
      }
      #reciters .reciter-card p {
        color:#f0d17a!important;
        font-size:clamp(12px,1.4vw,17px)!important;
        font-weight:700!important;
        line-height:1.5!important;
        text-shadow:none!important;
        margin:0 0 4px!important;
      }
      #reciters .reciter-tap {
        display:flex!important;align-items:center!important;justify-content:center!important;
        width:min(82%,500px)!important;min-height:44px!important;
        box-sizing:border-box!important;margin:4px auto 0!important;padding:8px 12px!important;
        border:2px solid #dcb84f!important;border-radius:999px!important;
        background:linear-gradient(180deg,#087b50,#03452f)!important;
        color:#fff!important;font-size:clamp(13px,1.5vw,18px)!important;
        font-weight:900!important;text-shadow:none!important;
        box-shadow:0 3px 10px #0006!important;
      }
      #reciters .reciter-credit { display:none!important; }
      #reciters .reciter-card.selected {
        border-color:#ffe58c!important;
        box-shadow:0 0 0 3px #f2d47755,0 12px 30px #000b!important;
      }
      #reciters .reciter-status,
      #reciters .reciter-player,
      #reciters .reciter-future {
        border:1px solid #cda84e!important;border-radius:20px!important;
        background:linear-gradient(145deg,#123526,#081b12)!important;
      }
      @media(max-width:700px) {
        #reciters .reciter-grid { grid-template-columns:1fr!important;gap:16px!important; }
        #reciters .reciter-card { aspect-ratio:.88/1;min-height:390px; }
        #reciters .reciter-card h3 { font-size:18px!important; }
        #reciters .reciter-card p { font-size:13px!important; }
        #reciters .reciter-tap { min-height:42px!important;width:84%!important; }
      }
      @media(min-width:701px) and (max-width:1100px) {
        #reciters .reciter-card { aspect-ratio:.9/1;min-height:360px; }
      }
    `;
    document.head.appendChild(style);
    document.head.appendChild(premiumStyle);

    const heading = section.querySelector(".reciter-library-head h2");
    const intro = section.querySelector(".reciter-library-head p");

    if (heading) heading.textContent = "کتابخانه تلاوت";

    if (intro) {
      intro.textContent =
        "قرآن کریم در مرکز این مجموعه؛ تصویر استاد مورد نظر را انتخاب کن تا تلاوت آغاز شود.";
    }

    const library = section.querySelector(".reciter-library");

    if (library && !library.querySelector(".quran-gallery-banner")) {
      const banner = document.createElement("div");
      banner.className = "quran-gallery-banner";

      banner.innerHTML = `
        <img loading="lazy"
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Qur%27an_and_Rehal.jpg"
          alt="قرآن کریم روی رحل">
        <div>
          <h3>قرآن کریم</h3>
          <p>کلام الله، محور و سرچشمهٔ این کتابخانهٔ تلاوت</p>
        </div>
      `;

      const head = library.querySelector(".reciter-library-head");

      if (head) head.after(banner);
      else library.prepend(banner);

      banner.querySelector("img").addEventListener("error", function () {
        this.style.display = "none";
      }, { once:true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installGallery, { once:true });
  } else {
    installGallery();
  }
  
  // تغییر نام کتابخانه در منوی اصلی
  document.querySelectorAll(
    '#tadabburNavigation button[data-page="reciters"]'
  ).forEach(button => {
    button.textContent = "🎙️ کتابخانه تلاوت";
  });

  // تغییر نام میان‌بر صفحه خانه
  const homeLink = document.querySelector(
    "#home .home-reciter-link h3"
  );

  if (homeLink) {
    homeLink.textContent = "🎙️ کتابخانه تلاوت";
  }


  // Final navigation safeguard: keep one working button for each page.
  function repairTafsirNavigation() {
    const nav = document.getElementById("tadabburNavigation");
    if (!nav) return;
    const seen = new Set();
    nav.querySelectorAll('button[data-page]').forEach((button) => {
      const key = button.dataset.page;
      if (seen.has(key)) button.remove();
      else seen.add(key);
    });
    if (!nav.querySelector('button[data-page="tafsir-library"]')) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.page = "tafsir-library";
      button.textContent = "📚 کتابخانه تفاسیر";
      const reciters = nav.querySelector('button[data-page="reciters"]');
      if (reciters) reciters.after(button);
      else nav.append(button);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", repairTafsirNavigation, { once: true });
  } else {
    repairTafsirNavigation();
  }
})();
