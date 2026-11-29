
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
      #reciters .reciter-grid {
        grid-template-columns:repeat(2,minmax(0,1fr))!important;
        gap:22px!important;
        align-items:stretch;
      }
      #reciters .reciter-card {
        position:relative;
        min-height:0;
        border:2px solid #cda84e!important;
        border-radius:26px!important;
        background:linear-gradient(155deg,#123c2c 0%,#071c14 78%)!important;
        box-shadow:0 12px 30px #0008, inset 0 0 0 1px #f1d58a44!important;
        transition:transform .2s ease, box-shadow .2s ease;
      }
      #reciters .reciter-card:active { transform:scale(.985); }
      #reciters .reciter-photo {
        height:300px!important;
        background:
          radial-gradient(ellipse at 50% 40%,#41634a 0%,#163b2b 48%,#071b14 100%)!important;
        isolation:isolate;
      }
      /* Keep the portraits unobstructed: no decorative overlays or empty badges. */
      #reciters .reciter-photo::before,
      #reciters .reciter-photo::after {
        content:none!important;
        display:none!important;
      }
      #reciters .reciter-photo img {
        object-fit:cover!important;
        object-position:center 22%!important;
        filter:saturate(.92) contrast(1.04);
      }
      /* All four reciter portraits use the same frame, crop, and card proportions. */
      #reciters .reciter-card[data-edition="ar.abdulbasit"] .reciter-photo,
      #reciters .reciter-card[data-edition="ar.alafasy"] .reciter-photo {
        height:300px!important;
        background:#081b13!important;
      }
      #reciters .reciter-card[data-edition="ar.abdulbasit"] .reciter-photo img,
      #reciters .reciter-card[data-edition="ar.alafasy"] .reciter-photo img {
        width:100%!important;
        height:100%!important;
        object-fit:cover!important;
        object-position:center 22%!important;
        background:#081b13!important;
      }
      #reciters .reciter-fallback[hidden] { display:none!important; }
      #reciters .reciter-fallback:not([hidden]) {
        position:absolute; inset:0; z-index:3;
        display:grid; place-items:center;
        color:#e5c575; font-size:58px;
      }
      #reciters .reciter-index {
        z-index:4;
        top:15px!important; right:15px!important;
        width:42px; height:42px; padding:0!important;
        display:grid; place-items:center;
        border:2px solid #e5c575!important;
        border-radius:50%!important;
        background:#06180feF!important;
        color:#f2d58a!important;
        font-size:18px!important;
        box-shadow:0 3px 12px #0008;
      }
      #reciters .reciter-card-body {
        position:relative;
        z-index:3;
        display:flex!important;
        flex:1;
        flex-direction:column;
        align-items:stretch;
        gap:8px!important;
        padding:20px 22px 22px!important;
        text-align:center!important;
        background:linear-gradient(180deg,#0a2419 0%,#07170f 100%);
      }
      #reciters .reciter-card h3 {
        color:#f0ce78!important;
        font-size:clamp(17px,2vw,22px)!important;
        line-height:1.8!important;
        text-align:center!important;
        margin:0!important;
      }
      #reciters .reciter-card p {
        color:#e2d9c6!important;
        font-size:14px!important;
        text-align:center!important;
        margin:0 0 6px!important;
      }
      #reciters .reciter-tap {
        display:flex!important;
        align-items:center;
        justify-content:center;
        gap:12px;
        width:100%;
        box-sizing:border-box;
        min-height:56px;
        margin-top:auto!important;
        padding:12px 16px!important;
        border:2px solid #d9b65f!important;
        border-radius:999px!important;
        background:linear-gradient(100deg,#087447,#075333 70%,#063c29)!important;
        color:#fff!important;
        font-size:16px!important;
        font-weight:800!important;
        text-align:center!important;
        box-shadow:0 5px 15px #0005,inset 0 1px #ffffff22;
      }
      #reciters .reciter-credit {
        text-align:center!important;
        margin-top:3px!important;
        color:#c9b982!important;
      }
      #reciters .reciter-credit a { color:#e5c575!important; }
      #reciters .reciter-card.selected {
        border:3px solid #f1d27b!important;
        box-shadow:0 0 0 4px #d8b66b33,0 14px 34px #0009!important;
      }
      #reciters .reciter-library-head {
        border:2px solid #cda84e!important;
        border-radius:24px!important;
        background:linear-gradient(125deg,#0b2a1d,#173e2c 55%,#0b2016)!important;
        box-shadow:inset 0 0 0 1px #f1d58a22,0 8px 22px #0005;
      }
      #reciters .reciter-library-head h2 {
        color:#f0ce78!important;
        letter-spacing:.2px;
      }
      #reciters .reciter-status,
      #reciters .reciter-player,
      #reciters .reciter-future {
        border:1px solid #cda84e!important;
        border-radius:20px!important;
        background:linear-gradient(145deg,#123526,#081b12)!important;
      }
      @media(max-width:700px) {
        #reciters .reciter-grid { grid-template-columns:1fr!important; gap:17px!important; }
        #reciters .reciter-photo { height:290px!important; }
      }
      @media(min-width:701px) and (max-width:1100px) {
        #reciters .reciter-photo { height:260px!important; }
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
