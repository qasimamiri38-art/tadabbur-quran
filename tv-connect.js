/* Tadabbur Quran — cross-device TV sender (Google Cast + Apple AirPlay) */
(function () {
  "use strict";
  if (window.__tadabburTvConnectInstalled) return;
  window.__tadabburTvConnectInstalled = true;

  // A custom receiver is required to show Tadabbur Quran's own TV screen.
  // Never silently fall back to Google's audio-only Default Media Receiver.
  const CUSTOM_CAST_RECEIVER = window.TADABBUR_CAST_RECEIVER_ID || "";
  const RECITERS = {
    "ar.alafasy": { name: "استاد مشاری بن راشد العفاسی", bitrate: 128, timingId: 7 },
    "ar.abdulbasit": { name: "استاد عبدالباسط عبدالصمد", bitrate: 192, timingId: 1 },
    "ar.husary": { name: "استاد محمود خلیل الحصری", bitrate: 128, timingId: 6 }
  };
  const $ = id => document.getElementById(id);
  let castContext = null;
  let remotePlayer = null;
  let remoteController = null;
  let castReady = false;
  let activeSession = false;
  let airPlayActive = false;
  let airPlayQueue = [];
  let airPlayQueueKey = "";
  let airPlayQueuePromise = null;
  let airPlayIndex = 0;
  let airPlayPreparing = false;
  let independentClient = null;
  let independentChannel = null;
  let independentRoomCode = "";
  let lastTvStatus = "آماده است؛ دکمهٔ سبز را بزن تا سوره روی تلویزیون پخش شود.";

  const style = document.createElement("style");
  style.textContent = [
    "#tadabburTvConnect{position:relative;direction:rtl;display:block;flex:1 0 100%;width:100%;box-sizing:border-box;margin:10px 0;padding:12px 14px;border:1px solid #b99a5a;border-radius:16px;background:linear-gradient(135deg,#10291d,#17231b);color:#f6eedb}",
    "#tadabburTvConnect .tv-main-row{display:flex;align-items:center;gap:14px}",
    "#tadabburTvConnect #tadabburTvMainButton{flex:0 0 auto;width:96px;height:96px;border-radius:50%;border:3px solid #d9b66c;background:radial-gradient(circle at 35% 30%,#1f7a4d,#0d4d2e 70%);color:#fff4df;font:inherit;font-weight:700;font-size:14px;line-height:1.5;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 4px 18px rgba(0,0,0,.45)}",
    "#tadabburTvConnect #tadabburTvMainButton .tv-main-icon{font-size:26px;line-height:1}",
    "#tadabburTvConnect .tv-main-info{flex:1;min-width:0}",
    "#tadabburTvConnect .tv-now{color:#e9dfc9;font-size:13px;line-height:1.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#tadabburTvConnect #tadabburTvOptionsToggle{margin-top:8px;min-height:34px;padding:5px 14px;border-radius:999px;background:#26382c;font-size:12px}",
    "#tadabburTvConnect #tadabburTvOptions{margin-top:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:center}",
    "#tadabburTvConnect #tadabburTvOptions[hidden]{display:none}",
    "#tadabburTvConnect #audio{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}",
    "#tadabburTvConnect.is-open #audio{position:static;width:100%;height:auto;opacity:1;pointer-events:auto;margin-top:10px}",
    "#tadabburTvConnect .tv-connect-heading{color:#e4c77d;font-weight:700;font-size:16px}",
    "#tadabburTvConnect .tv-connect-sub{grid-column:1/-1;color:#c9c4b5;font-size:12px;line-height:1.8}",
    "#tadabburTvConnect button,#tadabburTvConnect google-cast-launcher{min-height:46px;border:1px solid #b99a5a;border-radius:12px;background:#1b563e;color:#fff4df;padding:9px 12px;font:inherit;font-weight:600;cursor:pointer;text-align:center}",
    "#tadabburTvConnect #tvCastSlot{display:none;min-width:0}",
    "#tadabburTvConnect #tvCastSlot.is-ready{display:block}",
    "#tadabburTvConnect google-cast-launcher{display:block;width:100%;min-height:46px;box-sizing:border-box;--connected-color:#f0d58e;--disconnected-color:#fff4df}",
    "#tadabburTvConnect button:disabled{opacity:.45;cursor:not-allowed}",
    "#tadabburTvConnect .tv-remote-actions{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    "#tadabburTvConnect .tv-remote-actions button{background:#26382c}",
    "#tadabburTvConnect #tvConnectStatus{color:#f0d58e;font-size:13px;line-height:1.8}",
    "#tadabburTvConnect .tv-volume{grid-column:1/-1;display:flex;align-items:center;gap:10px;color:#e9dfc9;font-size:12px}",
    "#tadabburTvConnect .tv-volume input{flex:1;min-width:0;accent-color:#d9b66c}",
    "#tadabburTvConnect .tv-compat{grid-column:1/-1;color:#b9c3b9;font-size:11px;line-height:1.8}",
    "#homeAirPlayStatus{margin:-8px 0 16px;text-align:center;color:#d9c58f;font-size:13px;line-height:1.9}",
    "@media(max-width:650px){#tadabburTvConnect #tadabburTvMainButton{width:86px;height:86px;font-size:13px}#tadabburTvConnect #tadabburTvOptions{grid-template-columns:1fr}#tadabburTvConnect .tv-remote-actions{grid-template-columns:repeat(3,minmax(0,1fr))}}"
  ].join("\n");
  document.head.appendChild(style);

  function buildPanel() {
    if ($("tadabburTvConnect")) return;
    const anchor = $("tvConnectHelp") || $("tvModeToggle") || $("playSurah");
    if (!anchor) return;
    const panel = document.createElement("section");
    panel.id = "tadabburTvConnect";
    panel.innerHTML = [
      '<div class="tv-main-row">',
      '<button type="button" id="tadabburTvMainButton" aria-label="پخش سوره روی تلویزیون"><span class="tv-main-icon" aria-hidden="true">📺</span><span>پخش روی<br>تلویزیون</span></button>',
      '<div class="tv-main-info"><div class="tv-connect-heading">📺 پخش روی تلویزیون</div>',
      '<div id="tadabburTvNow" class="tv-now"></div>',
      '<div id="tvConnectStatus" role="status" aria-live="polite">آماده است؛ دکمهٔ سبز را بزن تا سوره روی تلویزیون پخش شود.</div></div></div>',
      '<button type="button" id="tadabburTvOptionsToggle" aria-expanded="false" aria-controls="tadabburTvOptions">گزینه‌های تلویزیون ▾</button>',
      '<div id="tadabburTvOptions" hidden>',
      '<div class="tv-connect-sub">یک روش اتصال را انتخاب کن. پس از اتصال، تلویزیون صدا را خودش پخش می‌کند و این دستگاه نقش کنترل از راه دور را دارد.</div>',
      '<div id="tvCastSlot"><google-cast-launcher id="tadabburCastLauncher" aria-label="اتصال به Google Cast"></google-cast-launcher></div>',
      '<button type="button" id="tadabburAirPlayButton"> پخش با AirPlay</button>',
      '<div class="tv-remote-actions"><button type="button" id="tadabburTvPlay">▶ پخش سوره روی تلویزیون</button><button type="button" id="tadabburTvPause" disabled>⏸ توقف / ادامه</button><button type="button" id="tadabburTvStop" disabled>⏹ قطع اتصال</button></div>',
      '<button type="button" id="tadabburIndependentStart" style="grid-column:1/-1">📺 راه‌اندازی پخش مستقل تلویزیون</button>',
      '<div id="tadabburIndependentCode" style="grid-column:1/-1;display:none;text-align:center;padding:12px;border:1px dashed #d9b66c;border-radius:12px;line-height:1.9"></div>',
      '<div class="tv-volume"><span>صدای تلویزیون</span><input id="tadabburTvVolume" type="range" min="0" max="1" step="0.05" value="0.8" disabled></div>',
      '<div class="tv-compat"><strong>برای پخش مستقل و ادامهٔ تلاوت هنگام رفتن به صفحه‌های دیگر آیپد:</strong> از دکمهٔ «راه‌اندازی پخش مستقل تلویزیون» کد ۱۶ رقمی را بساز. سپس در مرورگر خود تلویزیون Samsung نشانی tv-receiver.html را باز کن، کد را وارد کن، «اتصال» و بعد «شروع تلاوت روی تلویزیون» را بزن. پس از شروع، صدا و متن قرآن روی خود تلویزیون اجرا می‌شود؛ می‌توانی صفحهٔ آیپد را عوض کنی یا آن را ببندی و تلویزیون ادامه می‌دهد. برای این حالت از Screen Mirroring یا AirPlay استفاده نکن؛ آن‌ها صفحه یا صدای آیپد را منتقل می‌کنند و با تغییر صفحه ممکن است نمایش عوض شود. این روش از مرورگر تلویزیون استفاده می‌کند و هنوز اپ بومیِ قابل نصب از فروشگاه Samsung نیست.</div>',
      '</div>',
      '<audio id="audio" controls preload="none"></audio>'
    ].join("");
    anchor.insertAdjacentElement("afterend", panel);

    $("tadabburTvPlay").addEventListener("click", playOnCast);
    $("tadabburTvPause").addEventListener("click", toggleCastPlayback);
    $("tadabburTvStop").addEventListener("click", stopCastPlayback);
    $("tadabburTvVolume").addEventListener("input", event => {
      if (!remotePlayer || !remoteController || !activeSession) return;
      remotePlayer.volumeLevel = Number(event.target.value);
      remoteController.setVolumeLevel();
    });
    $("tadabburAirPlayButton").addEventListener("click", openAirPlayPicker);
    $("tadabburIndependentStart").addEventListener("click", startIndependentTvSession);
    $("tadabburTvMainButton").addEventListener("click", () => { playOnTvOneTap(); });
    $("tadabburTvOptionsToggle").addEventListener("click", () => {
      const options = $("tadabburTvOptions");
      setTvOptionsOpen(!!(options && options.hidden));
    });
    updateAirPlayAvailability();
    updateTvNow();
  }

  function setTvOptionsOpen(open) {
    const panel = $("tadabburTvConnect");
    const options = $("tadabburTvOptions");
    const toggle = $("tadabburTvOptionsToggle");
    if (options) options.hidden = !open;
    if (panel) panel.classList.toggle("is-open", !!open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "گزینه‌های تلویزیون ▴" : "گزینه‌های تلویزیون ▾";
    }
  }
  function tvConnectionLabel() {
    if (isAirPlayActive()) return "متصل با AirPlay";
    if (castContext && castContext.getCurrentSession()) return "متصل با Google Cast";
    if (independentChannel) return "پخش مستقل آماده است";
    return "هنوز به تلویزیون وصل نیست";
  }
  function tvConnected() {
    return isAirPlayActive() ||
      !!(castContext && castContext.getCurrentSession()) ||
      !!independentChannel;
  }
  function updateTvNow() {
    const node = $("tadabburTvNow");
    if (node) {
      node.textContent = selectedSurah().label + " · " + currentReciter().name + " · " + tvConnectionLabel();
    }
    syncHomeTvBar();
  }

  /* One TV system, two doors: the home-page bar («انتقال به
   * تلویزیون») and the قرآن کریم page button run the exact same
   * playOnTvOneTap() and show the same status, so a listener
   * never meets two different TV behaviours. The status line is
   * a sibling of the bar (not a child) because app-language.js
   * rewrites the bar's own text on language change. Tapping
   * while connected runs the same shared action, which resumes
   * AirPlay/Cast playback or re-sends the independent session;
   * disconnect stays in «گزینه‌های تلویزیون». */
  function syncHomeTvBar() {
    const bar = $("homeAirPlay");
    if (!bar) return;
    if (bar.dataset.tvBound !== "1") {
      bar.dataset.tvBound = "1";
      bar.onclick = () => { playOnTvOneTap(); };
    }
    let status = $("homeAirPlayStatus");
    if (!status) {
      status = document.createElement("div");
      status.id = "homeAirPlayStatus";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      bar.insertAdjacentElement("afterend", status);
    }
    bar.textContent = isAirPlayActive()
      ? "📺 متصل به تلویزیون · AirPlay"
      : (castContext && castContext.getCurrentSession())
        ? "📺 متصل به تلویزیون · Google Cast"
        : independentChannel
          ? "📺 پخش مستقل تلویزیون آماده است"
          : "📺 انتقال به تلویزیون · AirPlay";
    status.textContent = selectedSurah().label + " · " + currentReciter().name +
      " · " + tvConnectionLabel() +
      (independentRoomCode ? " · کد اتصال: " + independentRoomCode : "") +
      " — " + lastTvStatus;
    document.dispatchEvent(new CustomEvent("tadabbur:tv-state", {
      detail: {
        connected: tvConnected(),
        label: tvConnectionLabel(),
        surah: selectedSurah().label,
        status: lastTvStatus
      }
    }));
  }

  /* One beautiful button does the right thing by itself, like the
   * home-page voice button: AirPlay picker on iPhone/iPad Safari
   * (surah already loaded and playing, so choosing the TV is the
   * only step left), Google Cast where a registered receiver is
   * available, otherwise the independent TV receiver setup with
   * its code shown. Returns {path, message} so the voice guide
   * can speak exactly what happened — never a fake success: the
   * browser must show its own picker and the TV must support
   * AirPlay/Cast or open the receiver page. */
  function playOnTvOneTap() {
    const audio = $("audio");
    const surah = selectedSurah();
    if (isAirPlayActive()) {
      playOnCast();
      return { path: "airplay-playing", message: "تلاوت " + surah.label + " روی تلویزیون از طریق AirPlay پخش می‌شود." };
    }
    if (audio && typeof audio.webkitShowPlaybackTargetPicker === "function") {
      if (!airPlayQueue.length || airPlayQueueKey !== airPlayQueueKeyForSelection()) {
        prepareAirPlayQueue().catch(() => {});
        const message = "فایل صوتی سوره در حال آماده‌سازی است؛ چند لحظه بعد دوباره دکمهٔ پخش روی تلویزیون را بزنید.";
        setStatus(message);
        return { path: "prepare", message };
      }
      try {
        airPlayIndex = 0;
        audio.onended = playNextAirPlayAyah;
        audio.onerror = () => setStatus("فایل صوتی آیه بارگذاری نشد؛ منبع صوتی یا اتصال اینترنت را بررسی کن.");
        audio.src = airPlayQueue[0];
        audio.dataset.tvSource = airPlayQueueKey;
        audio.preload = "auto";
        audio.load();
        const playing = audio.play();
        if (playing && playing.catch) {
          playing.catch((error) => {
            setStatus("خطای پخش: " + (error?.name || "Error") +
              " — تلاوت روی تلویزیون شروع نشد؛ دوباره دکمه را بزنید.");
          });
        }
        /* Same tap, still inside the user gesture Safari requires. */
        audio.webkitShowPlaybackTargetPicker();
        const message = "فهرست AirPlay باز شد؛ تلویزیون را انتخاب کنید تا " + surah.label + " روی تلویزیون پخش شود.";
        setStatus(message);
        return { path: "airplay-picker", message };
      } catch (error) {
        const message = "AirPlay باز نشد: " + (error.message || "دوباره تلاش کن.");
        setStatus(message);
        return { path: "unavailable", message };
      }
    }
    if (castReady && castContext && CUSTOM_CAST_RECEIVER) {
      playOnCast();
      return { path: "cast", message: "فهرست تلویزیون‌های Google Cast باز می‌شود؛ تلویزیون را انتخاب کنید." };
    }
    if (independentChannel) {
      setTvOptionsOpen(true);
      sendIndependentSession();
      const message = "کد اتصال تلویزیون آماده است؛ آن را در صفحهٔ تلویزیون وارد کنید تا تلاوت آغاز شود.";
      setStatus(message);
      return { path: "independent", message };
    }
    setTvOptionsOpen(true);
    startIndependentTvSession();
    const message = "این مرورگر AirPlay ندارد؛ پخش مستقل تلویزیون راه‌اندازی شد و کد اتصال زیر دکمه نشان داده می‌شود.";
    setStatus(message);
    return { path: "independent", message };
  }

  function loadSupabaseSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
    if (window.__tadabburSupabaseLoading) return window.__tadabburSupabaseLoading;
    window.__tadabburSupabaseLoading = new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.async=true;
      script.onload=()=>window.supabase&&window.supabase.createClient?resolve(window.supabase):reject(new Error("کتابخانهٔ اتصال تلویزیون بارگذاری نشد"));
      script.onerror=()=>reject(new Error("اتصال به سرویس تلویزیون برقرار نشد"));
      document.head.appendChild(script);
    });
    return window.__tadabburSupabaseLoading;
  }
  async function startIndependentTvSession() {
    const button=$("tadabburIndependentStart");
    const codeBox=$("tadabburIndependentCode");
    if(button) button.disabled=true;
    try {
      const sdk=await loadSupabaseSdk();
      const client=sdk.createClient("https://qwneuagotrskouuwikak.supabase.co","sb_publishable_rMhKtE-Gq9ESxG-lC2qotA_FmmPUeo8");
      const bytes=new Uint8Array(8);
      crypto.getRandomValues(bytes);
      independentRoomCode=Array.from(bytes).map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
      independentClient=client;
      independentChannel=client.channel("tadabbur-tv-"+independentRoomCode,{config:{broadcast:{ack:true}}});
      independentChannel
        .on("broadcast",{event:"ready"},()=>{
          sendIndependentSession();
        })
        .on("broadcast",{event:"control"},({payload})=>{
          if(payload&&payload.action==="disconnected"){
            setStatus("اتصال مستقل تلویزیون پایان یافت.");
          }
        })
        .subscribe(status=>{
          if(status==="SUBSCRIBED"){
            setTvOptionsOpen(true);
            if(codeBox){
              codeBox.style.display="block";
              const receiverUrl=new URL("./tv-receiver.html",location.href).href;
              codeBox.innerHTML="کد اتصال تلویزیون<br><strong id='tadabburTvCodeValue' style='font-size:28px;letter-spacing:3px;direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:ui-monospace,monospace'>"+independentRoomCode+"</strong><br><button type='button' id='tadabburCopyTvCode' style='margin:8px;padding:8px 16px;border:1px solid #d9b66c;border-radius:9px;background:#1b563e;color:#fff4df;font:inherit'>کپی کد ۱۶ رقمی</button><br>در مرورگر تلویزیون این صفحه را باز کن:<br><a href='"+receiverUrl+"' target='_blank' style='color:#f0d58e;text-decoration:underline;direction:ltr;display:block;overflow-wrap:anywhere'>"+receiverUrl+"</a><br>در تلویزیون کد را Paste کن؛ شمارنده باید دقیقاً ۱۶ از ۱۶ را نشان بدهد. سپس «اتصال» و «شروع تلاوت» را بزن.<br><span style='font-size:11px'>پس از شروع، صدا روی خود تلویزیون اجرا می‌شود؛ بستن اپ آیپد پخش را قطع نمی‌کند.</span>";
              const copyButton=$("tadabburCopyTvCode");
              if(copyButton)copyButton.addEventListener("click",async()=>{
                try{await navigator.clipboard.writeText(independentRoomCode);copyButton.textContent="✓ کد کپی شد";}
                catch(_){const temp=document.createElement("textarea");temp.value=independentRoomCode;temp.style.position="fixed";temp.style.opacity="0";document.body.appendChild(temp);temp.select();try{document.execCommand("copy");copyButton.textContent="✓ کد کپی شد";}catch(__){copyButton.textContent="کد را دستی انتخاب کن";}temp.remove();}
              });
            }
            if(button){button.textContent="✓ تلویزیون آمادهٔ اتصال است";button.disabled=false;}
            const pause=$("tadabburTvPause"),stop=$("tadabburTvStop");
            if(pause)pause.disabled=false;if(stop)stop.disabled=false;
            setStatus("کد ۱۶ رقمی ساخته شد: " + independentRoomCode + " — آن را کامل در صفحهٔ تلویزیون وارد کن.");
          }else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED"){
            if(button)button.disabled=false;
            setStatus("اتصال سرویس تلویزیون برقرار نشد ("+status+"). اینترنت را بررسی کن و دوباره راه‌اندازی را بزن.");
          }
        });
    } catch(error) {
      if(button) button.disabled=false;
      setStatus("راه‌اندازی پخش مستقل ناموفق بود: "+(error.message||error));
    }
  }
  async function sendIndependentSession() {
    if(!independentChannel) return;
    const surah=selectedSurah(), reciter=currentReciter();
    const result=await independentChannel.send({type:"broadcast",event:"session",payload:{
      surahNumber:surah.number,surahName:surah.label,reciter:reciter.edition,
      reciterName:reciter.name,issuedAt:Date.now()
    }});
    setStatus(result==="ok"?"تلویزیون مستقل متصل شد؛ اکنون از دکمهٔ پخش روی تلویزیون استفاده کن.":"فرستادن اطلاعات تلاوت به تلویزیون ناموفق بود.");
  }
  async function sendIndependentControl(action,value) {
    if(!independentChannel) return false;
    try {
      await independentChannel.send({type:"broadcast",event:"control",payload:{action,value}});
      return true;
    } catch(error) {
      setStatus("فرمان به تلویزیون نرسید: "+(error.message||error));
      return false;
    }
  }

  function setStatus(message) {
    lastTvStatus = message;
    const node = $("tvConnectStatus");
    if (node) node.textContent = message;
    updateTvNow();
  }
  function updateAirPlayAvailability() {
    const button = $("tadabburAirPlayButton");
    if (!button) return;
    const audio = $("audio");
    const supported = !!(audio && typeof audio.webkitShowPlaybackTargetPicker === "function");
    button.disabled = !supported || airPlayPreparing;
    if (!supported) button.title = "AirPlay از این مرورگر پشتیبانی نمی‌شود؛ Safari روی iPhone یا iPad را امتحان کن.";
    else if (airPlayPreparing) button.title = "فایل صوتی سوره در حال آماده‌سازی است.";
  }
  function openAirPlayPicker() {
    const audio = $("audio");
    if (!audio || typeof audio.webkitShowPlaybackTargetPicker !== "function") {
      setStatus("AirPlay در این مرورگر در دسترس نیست. روی iPhone یا iPad از Safari استفاده کن.");
      return;
    }
    try {
      if (!airPlayQueue.length || airPlayQueueKey !== airPlayQueueKeyForSelection()) {
        prepareAirPlayQueue().catch(() => {});
        setStatus("فایل‌های صوتی معتبر در حال آماده‌سازی است؛ پس از آماده‌شدن دوباره AirPlay را بزن.");
        return;
      }
      audio.pause();
      audio.src = airPlayQueue[0];
      audio.dataset.tvSource = airPlayQueueKey;
      audio.preload = "auto";
      audio.load();
      audio.webkitShowPlaybackTargetPicker();
      setStatus("انتخابگر AirPlay باز شد. تلویزیون را انتخاب کن؛ سپس پخش سوره را بزن.");
    } catch (error) {
      setStatus("AirPlay باز نشد: " + (error.message || "دوباره تلاش کن."));
    }
  }

  function selectedSurah() {
    const select = $("surah");
    const number = Number(select && select.value);
    const label = select && select.selectedOptions && select.selectedOptions[0]
      ? select.selectedOptions[0].textContent.trim()
      : "سورهٔ قرآن";
    return { number: number || 1, label };
  }
  function currentReciter() {
    const select = $("quranReciter");
    const edition = (select && select.value) || localStorage.getItem("selectedReciter") || "ar.alafasy";
    return RECITERS[edition] ? { edition, ...RECITERS[edition] } : { edition: "ar.alafasy", ...RECITERS["ar.alafasy"] };
  }
  function audioEdition() {
    const edition = currentReciter().edition;
    return edition === "ar.abdulbasit" ? "ar.abdulbasitmurattal" : edition;
  }
  function airPlayQueueKeyForSelection() {
    return selectedSurah().number + "|" + audioEdition();
  }
  async function prepareAirPlayQueue() {
    const key = airPlayQueueKeyForSelection();
    if (airPlayQueueKey === key && airPlayQueue.length) return airPlayQueue;
    if (airPlayQueuePromise) return airPlayQueuePromise;
    airPlayPreparing = true;
    updateAirPlayAvailability();
    setStatus("در حال آماده‌سازی فایل‌های صوتی معتبر سوره برای AirPlay…");
    airPlayQueuePromise = (async () => {
      const response = await fetch("https://api.alquran.cloud/v1/surah/" + selectedSurah().number + "/" + audioEdition(), {
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("منبع صوتی قرآن پاسخ نداد (" + response.status + ").");
      const payload = await response.json();
      const ayahs = payload && payload.data && Array.isArray(payload.data.ayahs) ? payload.data.ayahs : [];
      const urls = ayahs.map(item => item && item.audio).filter(Boolean);
      if (!urls.length || urls.length !== ayahs.length) throw new Error("فایل‌های صوتی کامل این سوره برای قاری انتخاب‌شده پیدا نشد.");

      // Surah Al-Baqarah and the other surahs (except Al-Faatiha and At-Tawbah)
      // begin with a separate Bismillah recitation. AlQuran Cloud's ayah-1
      // audio starts at the actual first ayah (e.g. Alif-Laam-Meem), so prepend
      // the same reciter's Bismillah audio, taken from Al-Faatiha ayah 1.
      const surahNumber = selectedSurah().number;
      if (surahNumber !== 1 && surahNumber !== 9) {
        const basmalaResponse = await fetch("https://api.alquran.cloud/v1/surah/1/" + audioEdition(), {
          headers: { Accept: "application/json" }
        });
        if (!basmalaResponse.ok) throw new Error("صدای بسم‌الله برای قاری انتخاب‌شده دریافت نشد.");
        const basmalaPayload = await basmalaResponse.json();
        const basmalaUrl = basmalaPayload && basmalaPayload.data &&
          Array.isArray(basmalaPayload.data.ayahs) && basmalaPayload.data.ayahs[0]
          ? basmalaPayload.data.ayahs[0].audio : null;
        if (!basmalaUrl) throw new Error("صدای بسم‌الله برای قاری انتخاب‌شده موجود نیست.");
        urls.unshift(basmalaUrl);
      }
      airPlayQueue = urls;
      airPlayQueueKey = key;
      airPlayIndex = 0;
      const audio = $("audio");
      if (audio && audio.dataset.tadabburKeepAlive === "yes") {
        /* Voice conversation open: #audio is the playing silent
         * keep-alive. Preparing the AirPlay queue here (surah /
         * reciter change) used to pause() it and load ayah 1,
         * killing the unlock before the surah swap. Leave it
         * playing; the queue rebuilds on the next TV tap. */
        return urls;
      }
      if (audio) {
        audio.pause();
        audio.src = urls[0];
        audio.dataset.tvSource = key;
        audio.load();
      }
      setStatus("فایل‌های صوتی معتبر آماده شد. اکنون AirPlay را بزن و تلویزیون را انتخاب کن.");
      return urls;
    })().catch(error => {
      airPlayQueue = [];
      airPlayQueueKey = "";
      setStatus("آماده‌سازی AirPlay ناموفق بود: " + (error.message || error));
      throw error;
    }).finally(() => {
      airPlayPreparing = false;
      airPlayQueuePromise = null;
      updateAirPlayAvailability();
    });
    return airPlayQueuePromise;
  }
  function playNextAirPlayAyah() {
    const audio = $("audio");
    if (!audio || !airPlayQueue.length) return;
    airPlayIndex += 1;
    if (airPlayIndex >= airPlayQueue.length) {
      syncRemoteControls();
      setStatus("تلاوت سوره به پایان رسید.");
      return;
    }
    audio.src = airPlayQueue[airPlayIndex];
    audio.load();
    audio.play().then(syncRemoteControls).catch(error => {
      setStatus("پخش آیهٔ بعدی ناموفق بود: " + (error.message || error));
    });
  }

  async function fetchTimedChapterAudio(surahNumber, reciter) {
    const url = "https://api.quran.com/api/v4/chapter_recitations/" +
      reciter.timingId + "/" + surahNumber + "?segments=true";
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("دادهٔ زمان‌بندی کلمات برای این قاری دریافت نشد (" + response.status + ").");
    const payload = await response.json();
    const file = payload && payload.audio_file;
    const timestamps = file && Array.isArray(file.timestamps) ? file.timestamps : [];
    const hasWords = timestamps.some(v => Array.isArray(v.segments) && v.segments.length);
    if (!file || !file.audio_url || !hasWords) {
      throw new Error("برای این سوره و قاری، زمان‌بندی معتبر کلمه‌به‌کلمه موجود نیست.");
    }
    return { audioUrl: file.audio_url, timingReciterId: reciter.timingId };
  }

  /* Complete-surah fallback for Cast when word timing is absent.
   * Husary complete-surah files 403 on islamic.network (verified
   * 2026-12-25); his working source is mp3quran, as in the
   * reciter library. */
  function fallbackAudioUrl() {
    const surah = selectedSurah();
    const reciter = currentReciter();
    if (reciter.edition === "ar.husary") {
      return "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/" +
        String(surah.number).padStart(3, "0") + ".mp3";
    }
    return "https://cdn.islamic.network/quran/audio-surah/" + reciter.bitrate +
      "/" + audioEdition() + "/" + surah.number + ".mp3";
  }

  function initializeCast() {
    if (!window.cast || !window.cast.framework || !window.chrome || !window.chrome.cast) return;
    try {
      if (!CUSTOM_CAST_RECEIVER) {
        const castSlot = $("tvCastSlot");
        if (castSlot) castSlot.classList.remove("is-ready");
        setStatus("برای نمایش تصویر و متن قرآن، گیرندهٔ اختصاصی تدبر القرآن باید یک‌بار در Google Cast Console ثبت شود. تا آن زمان پخش صوتی عمومی جایگزین نمی‌شود.");
        return;
      }
      castContext = cast.framework.CastContext.getInstance();
      castContext.setOptions({
        receiverApplicationId: CUSTOM_CAST_RECEIVER,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
      });
      remotePlayer = new cast.framework.RemotePlayer();
      remoteController = new cast.framework.RemotePlayerController(remotePlayer);
      const changed = () => syncRemoteControls();
      [
        cast.framework.RemotePlayerEventType.IS_PAUSED_CHANGED,
        cast.framework.RemotePlayerEventType.IS_PLAYING_CHANGED,
        cast.framework.RemotePlayerEventType.PLAYER_STATE_CHANGED,
        cast.framework.RemotePlayerEventType.CURRENT_TIME_CHANGED,
        cast.framework.RemotePlayerEventType.DURATION_CHANGED,
        cast.framework.RemotePlayerEventType.VOLUME_LEVEL_CHANGED,
        cast.framework.RemotePlayerEventType.IS_MUTED_CHANGED
      ].forEach(type => remoteController.addEventListener(type, changed));
      castContext.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, event => {
        activeSession = event.sessionState === cast.framework.SessionState.SESSION_STARTED ||
          event.sessionState === cast.framework.SessionState.SESSION_RESUMED;
        syncRemoteControls();
        if (activeSession) setStatus("به تلویزیون با Google Cast وصل شدی. کنترل پخش فعال است.");
        else if (event.sessionState === cast.framework.SessionState.SESSION_ENDED) setStatus("اتصال Google Cast پایان یافت.");
        syncRemoteControls();
      });
      castReady = true;
      const castSlot = $("tvCastSlot");
      if (castSlot) castSlot.classList.add("is-ready");
      setStatus("Google Cast آماده است. تلویزیون یا گیرندهٔ سازگار را از دکمهٔ Cast انتخاب کن.");
      syncRemoteControls();
    } catch (error) {
      setStatus("راه‌اندازی Google Cast ناموفق بود: " + (error.message || "خطای ناشناخته"));
    }
  }

  async function playOnCast() {
    const audio = $("audio");
    if (isAirPlayActive()) {
      try {
        if (!airPlayQueue.length || airPlayQueueKey !== airPlayQueueKeyForSelection()) await prepareAirPlayQueue();
        airPlayIndex = 0;
        audio.onended = playNextAirPlayAyah;
        audio.onerror = () => setStatus("فایل صوتی آیه بارگذاری نشد؛ منبع صوتی یا اتصال اینترنت را بررسی کن.");
        audio.src = airPlayQueue[0];
        audio.dataset.tvSource = airPlayQueueKey;
        await audio.play();
        syncRemoteControls();
        setStatus("تلاوت سوره از طریق AirPlay آغاز شد؛ توقف و ادامه از همین دستگاه فعال است.");
      } catch (error) {
        setStatus("پخش AirPlay آغاز نشد: " + (error.message || "دوباره تلاش کن."));
      }
      return;
    }
    if (!castReady || !castContext) {
      if (!CUSTOM_CAST_RECEIVER) {
        setStatus("گیرندهٔ تصویری تدبر القرآن هنوز ثبت نشده است؛ AirPlay فقط صدا را منتقل می‌کند و صفحهٔ قرآن را نشان نمی‌دهد.");
      } else if (audio && typeof audio.webkitShowPlaybackTargetPicker === "function") {
        setStatus("ابتدا دکمهٔ AirPlay را بزن و تلویزیون را انتخاب کن؛ سپس پخش را آغاز کن.");
      } else {
        setStatus("این مرورگر AirPlay یا Google Cast را پشتیبانی نمی‌کند. از Safari در دستگاه اپل یا Chrome و گیرندهٔ Cast استفاده کن.");
      }
      return;
    }
    try {
      let session = castContext.getCurrentSession();
      if (!session) {
        await castContext.requestSession();
        session = castContext.getCurrentSession();
      }
      if (!session) throw new Error("گیرندهٔ تلویزیون انتخاب نشد.");
      const surah = selectedSurah();
      const reciter = currentReciter();
      setStatus("در حال آماده‌سازی تلاوت " + reciter.name + "…");
      let url = fallbackAudioUrl();
      let timingReciterId = null;
      try {
        const timedAudio = await fetchTimedChapterAudio(surah.number, reciter);
        url = timedAudio.audioUrl;
        timingReciterId = timedAudio.timingReciterId;
      } catch (timingError) {
        setStatus("تلاوت با منبع قبلی پخش می‌شود؛ زمان‌بندی دقیق کلمات فعلاً برای این اتصال در دسترس نیست.");
      }
      const mediaInfo = new chrome.cast.media.MediaInfo(url, "audio/mpeg");
      mediaInfo.streamType = chrome.cast.media.StreamType.BUFFERED;
      mediaInfo.metadata = new chrome.cast.media.GenericMediaMetadata();
      mediaInfo.metadata.title = surah.label;
      mediaInfo.metadata.artist = reciter.name;
      mediaInfo.metadata.albumName = "تدبر القرآن";
      mediaInfo.metadata.images = [new chrome.cast.Image(new URL("./icon-512.png", location.href).href)];
      mediaInfo.customData = {
        app: "tadabbur-quran",
        surahNumber: surah.number,
        surahName: surah.label,
        reciter: reciter.edition,
        reciterName: reciter.name,
        timingReciterId: timingReciterId,
        receiverScreen: "quran"
      };
      const request = new chrome.cast.media.LoadRequest(mediaInfo);
      request.autoplay = true;
      request.currentTime = 0;
      setStatus("در حال فرستادن تلاوت " + surah.label + " با صدای " + reciter.name + " به تلویزیون…");
      await session.loadMedia(request);
      activeSession = true;
      syncRemoteControls();
      setStatus("تلاوت روی گیرندهٔ تلویزیون آغاز شد. موبایل را می‌توانی به‌عنوان کنترل نگه داری.");
    } catch (error) {
      setStatus("پخش روی تلویزیون انجام نشد: " + (error.message || error));
    }
  }

  function isAirPlayActive() {
    const audio = $("audio");
    return !!(airPlayActive || (audio && audio.webkitCurrentPlaybackTargetIsWireless === true));
  }
  function toggleCastPlayback() {
    if(independentChannel){sendIndependentControl("toggle");return;}
    const connected = !!(castContext && castContext.getCurrentSession());
    if (connected && remoteController) {
      try { remoteController.playOrPause(); } catch (error) { setStatus("کنترل پخش ناموفق بود: " + error.message); }
      return;
    }
    const audio = $("audio");
    if (isAirPlayActive() && audio) {
      if (audio.paused) audio.play().then(syncRemoteControls).catch(error => setStatus("ادامهٔ پخش ناموفق بود: " + error.message));
      else audio.pause();
      syncRemoteControls();
    }
  }
  async function stopCastPlayback() {
    if(independentChannel){sendIndependentControl("stop");return;}
    try {
      const session = castContext && castContext.getCurrentSession();
      if (session) {
        await session.endSession(true);
        activeSession = false;
        syncRemoteControls();
        setStatus("پخش Google Cast متوقف و اتصال پایان یافت.");
        return;
      }
      const audio = $("audio");
      if (isAirPlayActive() && audio) {
        audio.pause();
        try { audio.currentTime = 0; } catch (_) {}
        syncRemoteControls();
        setStatus("پخش AirPlay متوقف شد. برای قطع مسیر AirPlay، دوباره انتخابگر AirPlay را باز کن و دستگاه را تغییر بده.");
      }
    } catch (error) {
      setStatus("توقف یا قطع اتصال ناموفق بود: " + (error.message || error));
    }
  }
  function syncRemoteControls() {
    const castConnected = !!(castContext && castContext.getCurrentSession());
    const airConnected = isAirPlayActive();
    const connected = castConnected || airConnected;
    const pause = $("tadabburTvPause");
    const stop = $("tadabburTvStop");
    const volume = $("tadabburTvVolume");
    const audio = $("audio");
    if (pause) {
      pause.disabled = !connected && !independentChannel;
      const paused = castConnected ? !!(remotePlayer && remotePlayer.isPaused) : !!(audio && audio.paused);
      pause.textContent = paused ? "▶ ادامهٔ پخش" : "⏸ توقف / ادامه";
    }
    if (stop) {
      stop.disabled = !connected && !independentChannel;
      stop.textContent = airConnected && !castConnected ? "⏹ توقف پخش" : "⏹ قطع اتصال";
    }
    updateTvNow();
    if (volume) {
      volume.disabled = !castConnected;
      if (castConnected && remotePlayer && typeof remotePlayer.volumeLevel === "number") volume.value = String(remotePlayer.volumeLevel);
      volume.title = airConnected && !castConnected ? "صدای AirPlay را با ریموت تلویزیون تنظیم کن." : "";
    }
  }

  function loadCastSdk() {
    if (window.cast && window.cast.framework) {
      initializeCast();
      return;
    }
    window.__onGCastApiAvailable = function (isAvailable) {
      if (isAvailable) initializeCast();
      else setStatus("Google Cast در این مرورگر در دسترس نیست. آیفون و آیپد می‌توانند AirPlay را امتحان کنند.");
    };
    const script = document.createElement("script");
    script.src = "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
    script.async = true;
    script.onerror = () => setStatus("کتابخانهٔ Google Cast بارگذاری نشد؛ اتصال اینترنت را بررسی کن.");
    document.head.appendChild(script);
  }

  function install() {
    buildPanel();
    syncHomeTvBar();
    /* app-language.js rewrites the home bar label after us on
     * load/language change; re-sync once it has settled. */
    window.setTimeout(syncHomeTvBar, 600);
    loadCastSdk();
    const surahSelect = $("surah");
    const reciterSelect = $("quranReciter");
    const refreshAirPlayQueue = () => {
      airPlayQueue = []; airPlayQueueKey = "";
      updateTvNow();
      prepareAirPlayQueue().catch(() => {});
    };
    if (surahSelect) surahSelect.addEventListener("change", refreshAirPlayQueue);
    if (reciterSelect) reciterSelect.addEventListener("change", refreshAirPlayQueue);
    const audio = $("audio");
    if (audio) {
      audio.disableRemotePlayback = false;
      audio.setAttribute("x-webkit-airplay", "allow");
      audio.setAttribute("preload", "auto");
      audio.addEventListener("loadedmetadata", updateAirPlayAvailability);
      audio.addEventListener("play", () => { updateAirPlayAvailability(); syncRemoteControls(); });
      audio.addEventListener("pause", syncRemoteControls);
      audio.addEventListener("ended", syncRemoteControls);
      audio.addEventListener("webkitcurrentplaybacktargetiswirelesschanged", () => {
        airPlayActive = audio.webkitCurrentPlaybackTargetIsWireless === true;
        syncRemoteControls();
        setStatus(airPlayActive
          ? "به تلویزیون از طریق AirPlay وصل شدی؛ کنترل توقف و ادامه فعال است."
          : "اتصال AirPlay پایان یافت.");
      });
      if (window.WebKitPlaybackTargetAvailabilityEvent) {
        audio.addEventListener("webkitplaybacktargetavailabilitychanged", event => {
          const button = $("tadabburAirPlayButton");
          if (button) button.disabled = event.availability !== "available";
          if (event.availability === "available") setStatus("تلویزیون AirPlay پیدا شد؛ برای اتصال دکمهٔ AirPlay را بزن.");
        });
      }
      airPlayActive = audio.webkitCurrentPlaybackTargetIsWireless === true;
      syncRemoteControls();
      prepareAirPlayQueue().catch(() => {});
    }
  }

  window.TadabburTv = {
    playOnTv: playOnTvOneTap,
    setOptionsOpen: setTvOptionsOpen,
    isConnected: tvConnected,
    status: () => lastTvStatus
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, { once: true });
  else install();
})();