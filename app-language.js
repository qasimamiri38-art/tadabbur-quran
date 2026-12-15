/* Tadabbur Al-Quran: app interface language foundation.
   Quran Arabic text and Quran translations are deliberately not modified here. */
(() => {
  "use strict";
  const KEY = "tadabburAppLanguage";
  const LANGS = {
    en: {name:"English",dir:"ltr",t:{
      language:"App language",home:"Home",reader:"Quran",reflection:"Reflection",videos:"Quran Videos",
      enter:"📖 Open the Holy Quran",homeLead:"Understand, reflect on, and live by the words of Allah",
      install:"Install app",surah:"Select a surah",translation:"Translation",font:"Quran script",
      tafsir:"Tafsir",noTafsir:"No tafsir",reciter:"Reciter:",tv:"📺 TV display",
      tvHelp:"📡 TV connection help",search:"Search in this surah…",resume:"Continue reading",
      playSurah:"▶ Play full surah",loading:"Loading the Quran…",reflectionTitle:"Reflection",
      reflectionLead:"From reading an ayah to reflecting on its message",videosTitle:"Quran Videos",
      chooseLanguage:"Choose app language",homeNow:"On Tadabbur Al-Quran now",connectingLive:"Connecting to live counter…",activeConnection:"Active connection",translationLanguage:"Translation language",quranScript:"Quran script",chooseSurah:"Select a surah",duaSearch:"Search duas or topics…",duaEmpty:"No duas found for this search.",prayerLocation:"Enable location to calculate prayer times.",getPrayerTimes:"Get prayer times",memorizeTitle:"Memorize the Holy Quran",savedEmpty:"No ayahs saved yet.",feedbackIntro:"Share your comment, suggestion, criticism, or a problem report with the app team.",homeAirplay:"📺 Cast to TV · AirPlay",reciterLibraryTitle:"🎙️ Quran reciters library",reciterLibraryLead:"Choose your preferred recitation from four reciters.",seeReciters:"View reciters"
    }},
    fa: {name:"فارسی",dir:"rtl",t:{
      language:"زبان برنامه",home:"خانه",reader:"قرآن",reflection:"تدبّر",videos:"ویدیوهای قرآن",
      enter:"📖 ورود به قرآن کریم",homeLead:"به سوی فهم، اندیشه و زندگی با کلام الله مجید",
      install:"نصب برنامه",surah:"انتخاب سوره",translation:"ترجمه",font:"رسم‌الخط قرآن",
      tafsir:"تفسیر",noTafsir:"بدون تفسیر",reciter:"قاری تلاوت:",tv:"📺 نمایش تلویزیونی",
      tvHelp:"📡 راهنمای اتصال تلویزیون",search:"جست‌وجو در آیات این سوره…",resume:"ادامه مطالعه",
      playSurah:"▶ پخش کامل سوره",loading:"در حال بارگذاری قرآن…",reflectionTitle:"پنجرهٔ تدبّر",
      reflectionLead:"از خواندن آیه تا اندیشیدن در پیام آن",videosTitle:"ویدیوهای قرآن",
      chooseLanguage:"انتخاب زبان برنامه",homeNow:"هم‌اکنون در تدبر القرآن",connectingLive:"در حال اتصال به شمارندهٔ زنده…",activeConnection:"اتصال فعال",translationLanguage:"زبان ترجمه",quranScript:"رسم‌الخط قرآن",chooseSurah:"انتخاب سوره",duaSearch:"جست‌وجوی دعا یا موضوع آن…",duaEmpty:"دعایی با این جست‌وجو پیدا نشد.",prayerLocation:"برای محاسبهٔ اوقات نماز، موقعیت مکانی را فعال کن.",getPrayerTimes:"دریافت اوقات نماز",memorizeTitle:"حفظ قرآن کریم",savedEmpty:"هنوز آیه‌ای نشان نشده است.",feedbackIntro:"نظر، پیشنهاد، انتقاد یا گزارش مشکل خود را با مدیریت برنامه شریک بسازید.",homeAirplay:"📺 انتقال به تلویزیون · AirPlay",reciterLibraryTitle:"🎙️ کتابخانهٔ قاریان قرآن",reciterLibraryLead:"از میان چهار قاری، تلاوت دلخواهت را انتخاب کن.",seeReciters:"دیدن قاریان",homeAirplay:"📺 انتقال به تلویزیون · AirPlay",reciterLibraryTitle:"🎙️ کتابخانهٔ قاریان قرآن",reciterLibraryLead:"از میان چهار قاری، تلاوت دلخواهت را انتخاب کن.",seeReciters:"دیدن قاریان"
    }},
    prs: {name:"دری",dir:"rtl",t:{
      language:"زبان برنامه",home:"خانه",reader:"قرآن",reflection:"تدبّر",videos:"ویدیوهای قرآن",
      enter:"📖 ورود به قرآن کریم",homeLead:"به سوی فهم، اندیشه و زندگی با کلام الله مجید",
      install:"نصب برنامه",surah:"انتخاب سوره",translation:"ترجمه",font:"رسم‌الخط قرآن",
      tafsir:"تفسیر",noTafsir:"بدون تفسیر",reciter:"قاری تلاوت:",tv:"📺 نمایش تلویزیونی",
      tvHelp:"📡 راهنمای اتصال تلویزیون",search:"جست‌وجو در آیات این سوره…",resume:"ادامه مطالعه",
      playSurah:"▶ پخش کامل سوره",loading:"در حال بارگذاری قرآن…",reflectionTitle:"پنجرهٔ تدبّر",
      reflectionLead:"از خواندن آیه تا اندیشیدن در پیام آن",videosTitle:"ویدیوهای قرآن",
      chooseLanguage:"انتخاب زبان برنامه",homeNow:"هم‌اکنون در تدبر القرآن",connectingLive:"در حال وصل‌شدن به شمارندهٔ زنده…",activeConnection:"اتصال فعال",translationLanguage:"زبان ترجمه",quranScript:"رسم‌الخط قرآن",chooseSurah:"انتخاب سوره",duaSearch:"جست‌وجوی دعا یا موضوع آن…",duaEmpty:"دعایی با این جست‌وجو پیدا نشد.",prayerLocation:"برای محاسبهٔ اوقات نماز، موقعیت مکانی را فعال کن.",getPrayerTimes:"دریافت اوقات نماز",memorizeTitle:"حفظ قرآن کریم",savedEmpty:"هنوز آیه‌ای نشان نشده است.",feedbackIntro:"نظر، پیشنهاد، انتقاد یا گزارش مشکل خود را با مدیریت برنامه شریک بسازید."
    }},
    ar: {name:"العربية",dir:"rtl",t:{
      language:"لغة التطبيق",home:"الرئيسية",reader:"القرآن",reflection:"التدبر",videos:"فيديوهات القرآن",
      enter:"📖 افتح القرآن الكريم",homeLead:"نحو فهم كلام الله والتفكر فيه والعمل به",
      install:"تثبيت التطبيق",surah:"اختر السورة",translation:"الترجمة",font:"رسم المصحف",
      tafsir:"التفسير",noTafsir:"بدون تفسير",reciter:"القارئ:",tv:"📺 عرض التلفاز",
      tvHelp:"📡 مساعدة الاتصال بالتلفاز",search:"ابحث في آيات هذه السورة…",resume:"متابعة القراءة",
      playSurah:"▶ تشغيل السورة كاملة",loading:"جارٍ تحميل القرآن…",reflectionTitle:"نافذة التدبر",
      reflectionLead:"من قراءة الآية إلى التأمل في معناها",videosTitle:"فيديوهات القرآن",
      chooseLanguage:"اختر لغة التطبيق",homeNow:"المستخدمون الآن في تدبر القرآن",connectingLive:"جارٍ الاتصال بالعداد المباشر…",activeConnection:"اتصال نشط",translationLanguage:"لغة الترجمة",quranScript:"رسم المصحف",chooseSurah:"اختر السورة",duaSearch:"ابحث عن دعاء أو موضوع…",duaEmpty:"لم يتم العثور على أدعية لهذا البحث.",prayerLocation:"فعّل الموقع لحساب مواقيت الصلاة.",getPrayerTimes:"عرض مواقيت الصلاة",memorizeTitle:"حفظ القرآن الكريم",savedEmpty:"لم يتم حفظ أي آية بعد.",feedbackIntro:"شارك تعليقك أو اقتراحك أو نقدك أو بلّغ عن مشكلة لفريق التطبيق.",homeAirplay:"📺 العرض على التلفاز · AirPlay",reciterLibraryTitle:"🎙️ مكتبة قرّاء القرآن",reciterLibraryLead:"اختر التلاوة التي تفضلها من بين أربعة قرّاء.",seeReciters:"عرض القرّاء"
    }},
    ru: {name:"Русский",dir:"ltr",t:{
      language:"Язык приложения",home:"Главная",reader:"Коран",reflection:"Размышление",videos:"Видео Корана",
      enter:"📖 Открыть Священный Коран",homeLead:"Понимать, осмысливать и жить словами Аллаха",
      install:"Установить приложение",surah:"Выберите суру",translation:"Перевод",font:"Шрифт Корана",
      tafsir:"Тафсир",noTafsir:"Без тафсира",reciter:"Чтец:",tv:"📺 Режим ТВ",
      tvHelp:"📡 Помощь с подключением ТВ",search:"Поиск в этой суре…",resume:"Продолжить чтение",
      playSurah:"▶ Читать суру полностью",loading:"Загрузка Корана…",reflectionTitle:"Окно размышления",
      reflectionLead:"От чтения аята к размышлению над его смыслом",videosTitle:"Видео Корана",
      chooseLanguage:"Выберите язык приложения",homeNow:"Сейчас в Tadabbur Al-Quran",connectingLive:"Подключение к счётчику…",activeConnection:"Активное подключение",translationLanguage:"Язык перевода",quranScript:"Шрифт Корана",chooseSurah:"Выберите суру",duaSearch:"Поиск дуа или темы…",duaEmpty:"По этому запросу дуа не найдены.",prayerLocation:"Включите геолокацию для расчёта времени молитв.",getPrayerTimes:"Получить время молитв",memorizeTitle:"Заучивание Священного Корана",savedEmpty:"Сохранённых аятов пока нет.",feedbackIntro:"Отправьте команде приложения отзыв, предложение, замечание или сообщение о проблеме.",homeAirplay:"📺 Трансляция на ТВ · AirPlay",reciterLibraryTitle:"🎙️ Библиотека чтецов Корана",reciterLibraryLead:"Выберите чтение одного из четырёх чтецов.",seeReciters:"Смотреть чтецов"
    }}
  };

  const detect = () => {
    const n = (navigator.language || "en").toLowerCase();
    if (n.startsWith("fa")) return "fa";
    if (n.startsWith("prs") || n.startsWith("ps") || n.startsWith("uz-af")) return "prs";
    if (n.startsWith("ar")) return "ar";
    if (n.startsWith("ru")) return "ru";
    return "en";
  };
  let current = LANGS[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : detect();

  function addPicker() {
    if (document.getElementById("appLanguagePicker")) return;
    const nav = document.getElementById("tadabburNavigation");
    const title = document.querySelector("header h1") || document.querySelector(".logo + h1") || document.querySelector("h1");
    if (!nav && !title) return;
    const wrap = document.createElement("div");
    wrap.className = "app-language-control";
    const label = document.createElement("label");
    label.htmlFor = "appLanguagePicker";
    label.textContent = "App language";
    const select = document.createElement("select");
    select.id = "appLanguagePicker";
    select.setAttribute("aria-label","App language");
    Object.entries(LANGS).forEach(([code, lang]) => {
      const option = document.createElement("option");
      option.value = code; option.textContent = lang.name; select.appendChild(option);
    });
    select.value = current;
    select.addEventListener("change", () => setLanguage(select.value));
    wrap.append(label, select);
    if (nav) nav.appendChild(wrap);
    else title.insertAdjacentElement("afterend", wrap);
  }

  const NAV_LABELS = {
    en:["🏠 Home","📖 Holy Quran","🎬 Quran Videos","✨ Reflection","🤲 Duas","🕌 Prayer & Qibla","🎙️ Reciters Library","📚 Tafsir Library","Quran Memorization","☆ Saved Ayahs","About & Sources","💬 Feedback"],
    fa:["🏠 خانه","📖 قرآن کریم","🎬 ویدیوهای قرآن","✨ پنجرهٔ تدبّر","🤲 دعاها","🕌 نماز و قبله","🎙️ کتابخانهٔ قاریان","📚 کتابخانهٔ تفاسیر","حفظ قرآن","☆ آیات نشان‌شده","درباره و منابع","💬 نظریات و پیشنهادها"],
    prs:["🏠 خانه","📖 قرآن کریم","🎬 ویدیوهای قرآن","✨ پنجرهٔ تدبّر","🤲 دعاها","🕌 نماز و قبله","🎙️ کتابخانهٔ قاریان","📚 کتابخانهٔ تفاسیر","حفظ قرآن","☆ آیات نشان‌شده","درباره و منابع","💬 نظریات و پیشنهادها"],
    ar:["🏠 الرئيسية","📖 القرآن الكريم","🎬 فيديوهات القرآن","✨ نافذة التدبر","🤲 الأدعية","🕌 الصلاة والقبلة","🎙️ مكتبة القراء","📚 مكتبة التفاسير","حفظ القرآن","☆ الآيات المحفوظة","حول التطبيق والمصادر","💬 الملاحظات والاقتراحات"],
    ru:["🏠 Главная","📖 Священный Коран","🎬 Видео Корана","✨ Размышление","🤲 Дуа","🕌 Намаз и кибла","🎙️ Библиотека чтецов","📚 Библиотека тафсиров","Заучивание Корана","☆ Сохранённые аяты","О приложении и источники","💬 Отзывы и предложения"]
  };
  const PAGE_HEADINGS = {
    en:{duas:"Dua Library",prayer:"Prayer Times & Adhan",reciters:"Reciters Library",memorize:"Quran Memorization",saved:"Saved Ayahs",about:"About & Sources",feedback:"Feedback & Suggestions"},
    fa:{duas:"کتابخانهٔ دعاها",prayer:"اوقات نماز و اذان",reciters:"کتابخانهٔ قاریان",memorize:"حفظ قرآن کریم",saved:"آیات نشان‌شده",about:"درباره و منابع",feedback:"نظریات و پیشنهادها"},
    prs:{duas:"کتابخانهٔ دعاها",prayer:"اوقات نماز و اذان",reciters:"کتابخانهٔ قاریان",memorize:"حفظ قرآن کریم",saved:"آیات نشان‌شده",about:"درباره و منابع",feedback:"نظریات و پیشنهادها"},
    ar:{duas:"مكتبة الأدعية",prayer:"مواقيت الصلاة والأذان",reciters:"مكتبة القراء",memorize:"حفظ القرآن الكريم",saved:"الآيات المحفوظة",about:"حول التطبيق والمصادر",feedback:"الملاحظات والاقتراحات"},
    ru:{duas:"Библиотека дуа",prayer:"Время молитв и азан",reciters:"Библиотека чтецов",memorize:"Заучивание Корана",saved:"Сохранённые аяты",about:"О приложении и источники",feedback:"Отзывы и предложения"}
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
    const picker = document.getElementById("appLanguagePicker");
    if (picker) picker.value = current;
    const label = document.querySelector(".app-language-control label");
    if (label) label.textContent = t.language;

    setText("#home .home-cover-content p",t.homeLead);
    setText("#home .live-users-copy strong",t.homeNow);
    setText("#liveUsersStatus",t.connectingLive);
    setText("#home .live-users-caption",t.activeConnection);
    setText("#homeEnterReader",t.enter);
    setText("#homeAirPlay",t.homeAirplay);
    setText("#home .home-reciter-link h3",t.reciterLibraryTitle);
    setText("#home .home-reciter-link p",t.reciterLibraryLead);
    setText("#home .home-reciter-link button",t.seeReciters);
    const languageSelect = document.getElementById("language");
    if(languageSelect) languageSelect.setAttribute("aria-label",t.translationLanguage);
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
    const navLabels = NAV_LABELS[current] || NAV_LABELS.en;
    navButtons.forEach((button,index)=>{ if(navLabels[index]) button.textContent=navLabels[index]; });
    const headings = PAGE_HEADINGS[current] || PAGE_HEADINGS.en;
    Object.entries(headings).forEach(([page,label])=>{
      const section = document.getElementById(page);
      const heading = section && section.querySelector("h2");
      if(heading) heading.textContent=label;
    });
    document.querySelectorAll("[data-app-i18n]").forEach(el => {
      const key=el.getAttribute("data-app-i18n"); if(t[key]) el.textContent=t[key];
    });
  }
  function setLanguage(code) {
    if (!LANGS[code]) return;
    current=code;
    try { localStorage.setItem(KEY,code); } catch {}
    apply();
    document.dispatchEvent(new CustomEvent("tadabbur:languagechange",{detail:{language:code,direction:LANGS[code].dir}}));
  }
  const style=document.createElement("style");
  style.textContent=".app-language-control{position:relative;z-index:10;grid-column:1/-1;justify-self:end;display:flex;align-items:center;justify-content:center;gap:8px;width:max-content;max-width:100%;margin:0;padding:5px 9px;border:1px solid rgba(216,182,107,.55);border-radius:12px;background:rgba(5,18,12,.92);color:#f5eddd}.app-language-control label{font-size:12px}.app-language-control select{min-width:105px;max-width:145px;padding:5px 8px;font-size:13px}@media(max-width:600px){.app-language-control{gap:6px;padding:5px 7px}.app-language-control label{display:block;font-size:11px}.app-language-control select{min-width:98px;max-width:130px;font-size:12px}}";
  document.head.appendChild(style);
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{addPicker();apply();});
  else {addPicker();apply();}
  const homeObserver = new MutationObserver(() => apply());
  const observeHome = () => { const home = document.getElementById("home"); if (home) homeObserver.observe(home,{childList:true}); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",observeHome,{once:true}); else observeHome();
  window.TadabburAppLanguage={set:setLanguage,get:()=>current,languages:Object.keys(LANGS)};
})();