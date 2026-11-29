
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
      /* Ornate mosque-inspired reciter cards matching the approved reference. */
      #reciters .reciter-grid {
        display:grid!important;
        grid-template-columns:repeat(2,minmax(0,1fr))!important;
        gap:18px!important;
        align-items:stretch;
      }
      #reciters .reciter-card {
        position:relative!important;
        display:block!important;
        aspect-ratio:1.46/1;
        min-height:300px;
        padding:0!important;
        overflow:hidden!important;
        border:3px solid #d8ad3d!important;
        border-radius:34px!important;
        background:
          radial-gradient(ellipse at 50% 24%,rgba(27,92,72,.55),transparent 48%),
          linear-gradient(145deg,#062b25,#031b18 72%,#02120f)!important;
        box-shadow:0 10px 28px #0009,inset 0 0 0 2px #f6d77a55!important;
        isolation:isolate;
        text-align:center!important;
      }
      #reciters .reciter-card::before {
        content:"";
        position:absolute;
        z-index:2;
        inset:7px;
        border:1px solid rgba(239,198,91,.85);
        border-radius:27px;
        pointer-events:none;
        background:
          radial-gradient(ellipse at 0% 0%,rgba(218,178,73,.18),transparent 34%),
          radial-gradient(ellipse at 100% 0%,rgba(218,178,73,.18),transparent 34%);
        box-shadow:inset 0 0 24px #d9b65c18;
      }
      #reciters .reciter-card::after {
        content:"✥";
        position:absolute;
        z-index:4;
        top:12px;
        left:12px;
        width:39px;
        height:39px;
        display:grid;
        place-items:center;
        border:2px solid #e6c45e;
        border-radius:50%;
        color:#f4d77e;
        background:#06241e;
        font-size:22px;
        pointer-events:none;
      }
      #reciters .reciter-photo {
        position:absolute!important;
        inset:0!important;
        width:100%!important;
        height:100%!important;
        overflow:hidden!important;
        background:
          radial-gradient(ellipse at 50% 65%,#a77b35 0 2%,transparent 3%),
          linear-gradient(180deg,#0d4439,#061f1b 70%,#02130f)!important;
        z-index:0;
      }
      #reciters .reciter-photo::before {
        content:"";
        position:absolute;
        z-index:1;
        inset:0;
        pointer-events:none;
        background:
          linear-gradient(180deg,rgba(2,22,19,.04) 0%,rgba(2,22,19,.02) 38%,rgba(2,22,19,.65) 67%,#021712 100%),
          radial-gradient(ellipse at 50% 18%,transparent 28%,rgba(1,17,14,.34) 100%);
      }
      #reciters .reciter-photo img {
        display:block!important;
        width:100%!important;
        height:100%!important;
        object-fit:cover!important;
        object-position:center 22%!important;
        filter:saturate(1.03) contrast(1.04);
      }
      #reciters .reciter-fallback[hidden] { display:none!important; }
      #reciters .reciter-fallback:not([hidden]) {
        position:absolute;inset:0;z-index:1;
        display:grid;place-items:center;
        color:#f0d078;font-size:58px;
      }
      #reciters .reciter-index {
        position:absolute!important;
        z-index:5!important;
        top:13px!important;
        right:13px!important;
        width:43px!important;
        height:43px!important;
        display:grid!important;
        place-items:center!important;
        border:2px solid #f1d477!important;
        border-radius:50%!important;
        background:#031a16ed!important;
        color:#fff0ae!important;
        font-size:20px!important;
        box-shadow:0 2px 10px #0008;
      }
      #reciters .reciter-card-body {
        position:absolute!important;
        z-index:3!important;
        inset:auto 0 0!important;
        display:flex!important;
        flex-direction:column!important;
        align-items:center!important;
        gap:5px!important;
        width:100%!important;
        box-sizing:border-box!important;
        padding:62px 16px 17px!important;
        background:linear-gradient(180deg,transparent 0%,rgba(1,24,19,.82) 28%,#021a15 100%)!important;
        text-align:center!important;
        direction:rtl!important;
      }
      #reciters .reciter-card h3 {
        color:#fff!important;
        font-size:clamp(17px,2.1vw,27px)!important;
        font-weight:900!important;
        line-height:1.6!important;
        text-shadow:0 2px 5px #000,0 0 12px #000!important;
        margin:0!important;
      }
      #reciters .reciter-card p {
        color:#f0d17a!important;
        font-size:clamp(13px,1.4vw,18px)!important;
        font-weight:700!important;
        line-height:1.6!important;
        text-shadow:0 2px 4px #000!important;
        margin:0 0 5px!important;
      }
      #reciters .reciter-tap {
        display:flex!important;
        align-items:center!important;
        justify-content:center!important;
        width:min(76%,520px)!important;
        min-height:48px!important;
        box-sizing:border-box!important;
        margin:4px auto 0!important;
        padding:9px 16px!important;
        border:2px solid #dcb84f!important;
        border-radius:999px!important;
        background:linear-gradient(180deg,#087b50,#03452f)!important;
        color:#fff!important;
        font-size:clamp(14px,1.6vw,20px)!important;
        font-weight:900!important;
        text-shadow:0 1px 2px #0008;
        box-shadow:0 4px 13px #0008,inset 0 1px #ffffff33!important;
      }
      #reciters .reciter-credit {
        display:none!important;
      }
      #reciters .reciter-card.selected {
        border-color:#ffe58c!important;
        box-shadow:0 0 0 3px #f2d47755,0 12px 30px #000b!important;
      }
      #reciters .reciter-status,
      #reciters .reciter-player,
      #reciters .reciter-future {
        border:1px solid #cda84e!important;
        border-radius:20px!important;
        background:linear-gradient(145deg,#123526,#081b12)!important;
      }
      @media(max-width:700px) {
        #reciters .reciter-grid { grid-template-columns:1fr!important;gap:16px!important; }
        #reciters .reciter-card { aspect-ratio:1.35/1;min-height:270px; }
        #reciters .reciter-card-body { padding:54px 12px 13px!important; }
        #reciters .reciter-card h3 { font-size:19px!important; }
        #reciters .reciter-card p { font-size:14px!important; }
        #reciters .reciter-tap { min-height:44px!important;width:82%!important; }
      }
      @media(min-width:701px) and (max-width:1100px) {
        #reciters .reciter-card { aspect-ratio:1.38/1;min-height:270px; }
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

})();
