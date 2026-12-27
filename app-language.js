/* Tadabbur Al-Quran: Dari-only interface (قسیم, 2026-12-27:
   «همهٔ زبان‌ها را حذف کن، فقط دری بماند»).
   There is no language picker and no other app language: every visit
   lands in Dari, including devices that previously stored another
   language. Quran Arabic text, reciter names and English surah names
   in cards are content, not app language, and are not modified here. */
(() => {
  "use strict";
  const KEY = "tadabburAppLanguage";
  const LANGS = {
    prs: {name:"دری",dir:"rtl",t:{
      language:"زبان برنامه",home:"خانه",reader:"قرآن",reflection:"تدبّر",videos:"ویدیوهای قرآن",
      enter:"📖 ورود به قرآن کریم",homeLead:"به سوی فهم، اندیشه و زندگی با کلام الله مجید",
      install:"نصب برنامه",surah:"انتخاب سوره",translation:"ترجمه",font:"رسم‌الخط قرآن",
      tafsir:"تفسیر",noTafsir:"بدون تفسیر",reciter:"قاری تلاوت:",tv:"📺 نمایش تلویزیونی",
      tvHelp:"📡 راهنمای اتصال تلویزیون",search:"جست‌وجو در آیات این سوره…",resume:"ادامه مطالعه",
      playSurah:"▶ پخش کامل سوره",loading:"در حال بارگذاری قرآن…",reflectionTitle:"پنجرهٔ تدبّر",
      reflectionLead:"از خواندن آیه تا اندیشیدن در پیام آن",videosTitle:"ویدیوهای قرآن",
      chooseLanguage:"انتخاب زبان برنامه",homeNow:"هم‌اکنون در تدبر القرآن",connectingLive:"در حال وصل‌شدن به شمارندهٔ زنده…",activeConnection:"اتصال فعال",translationLanguage:"زبان ترجمه",quranScript:"رسم‌الخط قرآن",chooseSurah:"انتخاب سوره",duaSearch:"جست‌وجوی دعا یا موضوع آن…",duaEmpty:"دعایی با این جست‌وجو پیدا نشد.",prayerLocation:"برای محاسبهٔ اوقات نماز، موقعیت مکانی را فعال کن.",getPrayerTimes:"دریافت اوقات نماز",memorizeTitle:"حفظ قرآن کریم",savedEmpty:"هنوز آیه‌ای نشان نشده است.",feedbackIntro:"نظر، پیشنهاد، انتقاد یا گزارش مشکل خود را با مدیریت برنامه شریک بسازید."
    ,homeAirplay:"📺 انتقال به تلویزیون · AirPlay",reciterLibraryTitle:"🎙️ کتابخانهٔ قاریان قرآن",reciterLibraryLead:"از میان چهار قاری، تلاوت دلخواهت را انتخاب کن.",seeReciters:"دیدن قاریان"
    }}
  };
  const current = "prs";
  /* Overwrite any previously stored non-Dari preference so no other
     part of the app can resurrect another language. */
  try { localStorage.setItem(KEY, current); } catch {}

  const NAV_LABELS = {
    prs:["🏠 خانه","📖 قرآن کریم","🎬 ویدیوهای قرآن","✨ پنجرهٔ تدبّر","🤲 دعاها","🕌 نماز و قبله","🎙️ کتابخانهٔ قاریان","📚 کتابخانهٔ تفاسیر","حفظ قرآن","☆ آیات نشان‌شده","درباره و منابع","💬 نظریات و پیشنهادها"]
  };
  const PAGE_HEADINGS = {
    prs:{duas:"کتابخانهٔ دعاها",prayer:"اوقات نماز و اذان",reciters:"کتابخانهٔ قاریان",memorize:"حفظ قرآن کریم",saved:"آیات نشان‌شده",about:"درباره و منابع",feedback:"نظریات و پیشنهادها"}
  };
  const setText = (selector, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.textContent = value;
  };
  function apply() {
    const lang = LANGS[current], t = lang.t;
    document.documentElement.lang = current === "prs" ? "fa-AF" : current;
    document.documentElement.dir = lang.dir;
    document.documentElement.dataset.appLanguage = current;

    setText("#home .home-cover-content p",t.homeLead);
    setText("#home .live-users-copy strong",t.homeNow);
    setText("#liveUsersStatus",t.connectingLive);
    setText("#home .live-users-caption",t.activeConnection);
    setText("#homeEnterReader",t.enter);
    setText("#homeAirPlay",t.homeAirplay);
    setText("#home .home-reciter-link h3",t.reciterLibraryTitle);
    setText("#home .home-reciter-link p",t.reciterLibraryLead);
    setText("#home .home-reciter-link button",t.seeReciters);
    const surahSelect = document.getElementById("surah");
    if(surahSelect && surahSelect.options.length===1 && /در حال دریافت/.test(surahSelect.options[0].text)) surahSelect.options[0].text=t.chooseSurah;
    const duaSearch = document.getElementById("duaSearch");
    if(duaSearch) duaSearch.placeholder=t.duaSearch;
    setText("#duaEmpty",t.duaEmpty);
    setText("#prayer .panel p.muted",t.prayerLocation);
    setText("#prayerLocate",t.getPrayerTimes);
    setText("#memorize #allSurahMemorize > h2",t.memorizeTitle);
    setText("#saved .empty",t.savedEmpty);
    setText("#feedback .about-intro",t.feedbackIntro);
    setText("#install",t.install);
    setText(".reciter-picker label",t.reciter);
    setText("#tvModeToggle",t.tv);
    setText("#tvConnectHelp",t.tvHelp);
    setText("#resume",t.resume);
    setText("#playSurah",t.playSurah);
    const search = document.getElementById("search");
    if(search) search.placeholder=t.search;
    const surah = document.getElementById("surah");
    if(surah && surah.options.length===1 && /در حال دریافت/.test(surah.options[0].text)) surah.options[0].text=t.surah;
    const translation = document.getElementById("translation");
    if(translation && translation.options.length) translation.setAttribute("aria-label",t.translation);
    const font = document.getElementById("quranFont");
    if(font) font.setAttribute("aria-label",t.font);
    const tafsir = document.getElementById("tafsir");
    if(tafsir && tafsir.options.length && tafsir.options[0].value==="") tafsir.options[0].text=t.noTafsir;
    const reflectionTitle = document.querySelector("#reflection .reflection-hero h2");
    if(reflectionTitle) reflectionTitle.textContent=t.reflectionTitle;
    setText("#reflection .reflection-hero p",t.reflectionLead);
    const videoHeading = document.querySelector("#videos .qv-heading h2");
    if(videoHeading) videoHeading.textContent=t.videosTitle;
    const status = document.getElementById("status");
    if(status && /در حال بارگذاری قرآن/.test(status.textContent)) status.textContent=t.loading;
    const navButtons = document.querySelectorAll("#tadabburNavigation [data-page]");
    const navLabels = NAV_LABELS.prs;
    navButtons.forEach((button,index)=>{ if(navLabels[index]) button.textContent=navLabels[index]; });
    const headings = PAGE_HEADINGS.prs;
    Object.entries(headings).forEach(([page,label])=>{
      const section = document.getElementById(page);
      const heading = section && section.querySelector("h2");
      if(heading) heading.textContent=label;
    });
    document.querySelectorAll("[data-app-i18n]").forEach(el => {
      const key=el.getAttribute("data-app-i18n"); if(t[key]) el.textContent=t[key];
    });
  }
  function setLanguage() {
    /* Dari only: ignore any requested language, stay in Dari. */
    try { localStorage.setItem(KEY, current); } catch {}
    apply();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",apply);
  else apply();
  const homeObserver = new MutationObserver(() => apply());
  const observeHome = () => { const home = document.getElementById("home"); if (home) homeObserver.observe(home,{childList:true}); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",observeHome,{once:true}); else observeHome();
  window.TadabburAppLanguage={set:setLanguage,get:()=>current,languages:["prs"]};
})();
