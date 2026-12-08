/* Quran display repair — rendering only; Quran source strings remain unchanged.
   Uses the matching Uthmanic Hafs v18 webfont in WOFF2 with TTF fallback. */
(() => {
  "use strict";
  const css = `
    @font-face {
      font-family: "TadabburUthmanicHafs";
      src:
        url("https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.woff2") format("woff2"),
        url("https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.ttf") format("truetype");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
    }
    #videos .qv-ayah-ar,
    #videos .qv-basmala {
      font-family: "TadabburUthmanicHafs", "Amiri Quran", "Traditional Arabic", serif !important;
      font-synthesis: none;
      font-kerning: normal;
      font-variant-ligatures: contextual common-ligatures;
      text-rendering: optimizeLegibility;
      direction: rtl;
      unicode-bidi: isolate;
      overflow-wrap: normal;
      word-break: normal;
    }
    #videos .qv-ayah-ar {
      line-height: 2.25 !important;
      letter-spacing: 0 !important;
      text-align: center !important;
      font-size: clamp(25px, 3.2vw, 39px) !important;
    }
    #videos .qv-basmala {
      line-height: 2.25 !important;
      font-size: clamp(27px, 3vw, 40px) !important;
      text-align: center !important;
      margin: 0 0 12px !important;
    }
    #videos .qv-ayah-num {
      font-family: "TadabburUthmanicHafs", "Amiri Quran", serif;
      unicode-bidi: isolate;
    }
    @media (max-width: 760px) {
      #videos .qv-ayah-ar { line-height: 2.1 !important; font-size: clamp(24px, 6vw, 33px) !important; }
    }
  `;
  const style = document.createElement("style");
  style.id = "tadabbur-quran-rendering-repair";
  style.textContent = css;
  document.body.appendChild(style);

  const verifyFont = async () => {
    const sample = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۛ";
    try {
      await document.fonts.load('32px "TadabburUthmanicHafs"', sample);
      const loaded = document.fonts.check('32px "TadabburUthmanicHafs"', sample);
      document.documentElement.dataset.quranFontStatus = loaded ? "loaded" : "fallback";
      if (!loaded) console.warn("Tadabbur Quran: Uthmanic Hafs font did not load; fallback font is active.");
    } catch (error) {
      document.documentElement.dataset.quranFontStatus = "fallback";
      console.warn("Tadabbur Quran font check:", error);
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", verifyFont, { once: true });
  } else {
    verifyFont();
  }
})();
