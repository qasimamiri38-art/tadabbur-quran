(() => {
  "use strict";
  if (document.getElementById("tadabburAiLauncher")) return;
  const API = "https://qwneuagotrskouuwikak.supabase.co/functions/v1/quran-guide";
  const LANGS = {
    en:{name:"English",voice:"en-US",hello:"Assalamu alaikum. I am your Quran guide. How can I help?",placeholder:"Write your question…",send:"Send",listen:"Speak",title:"Quran Guide",working:"Thinking…",error:"The AI service is not connected yet. Please try again later.",unsupported:"Voice input is not available in this browser. You can type your question."},
    fa:{name:"فارسی",voice:"fa-IR",hello:"سلام! من راهنمای قرآن شما هستم. چطور می‌توانم کمک کنم؟",placeholder:"پرسش خود را بنویسید…",send:"ارسال",listen:"گفتار",title:"راهنمای هوشمند قرآن",working:"در حال فکر کردن…",error:"سرویس هوش مصنوعی هنوز آماده نشده است. لطفاً بعداً دوباره تلاش کنید.",unsupported:"ورودی صوتی در این مرورگر فعال نیست. می‌توانید پرسش خود را بنویسید."},
    prs:{name:"دری",voice:"fa-AF",hello:"سلام! من راهنمای قرآن شما هستم. چطور کمک کرده می‌توانم؟",placeholder:"پرسش خود را بنویسید…",send:"فرستادن",listen:"صحبت کنید",title:"راهنمای هوشمند قرآن",working:"در حال بررسی…",error:"خدمات هوش مصنوعی هنوز وصل نشده است. لطفاً بعداً دوباره کوشش کنید.",unsupported:"ورودی صوتی در این مرورگر کار نمی‌کند. اپ را مستقیم در سافاری یا کروم باز کنید، نه داخل یک اپ دیگر؛ یا پرسش خود را بنویسید."},
    ar:{name:"العربية",voice:"ar-SA",hello:"السلام عليكم. أنا مساعدك القرآني. كيف يمكنني مساعدتك؟",placeholder:"اكتب سؤالك…",send:"إرسال",listen:"تحدث",title:"المرشد القرآني الذكي",working:"جارٍ التفكير…",error:"خدمة الذكاء الاصطناعي غير متصلة بعد. حاول لاحقاً.",unsupported:"الإدخال الصوتي غير متاح في هذا المتصفح. يمكنك كتابة سؤالك."},
    ru:{name:"Русский",voice:"ru-RU",hello:"Мир вам! Я ваш помощник по Корану. Чем могу помочь?",placeholder:"Напишите свой вопрос…",send:"Отправить",listen:"Говорить",title:"Умный помощник по Корану",working:"Думаю…",error:"Сервис ИИ ещё не подключён. Попробуйте позже.",unsupported:"Голосовой ввод недоступен в этом браузере. Вы можете написать вопрос."}
  };
  const getLang = () => {
    const current = window.TadabburAppLanguage?.get?.();
    return LANGS[current] ? current : (document.documentElement.dataset.appLanguage || "prs");
  };
  let language = getLang(), history = [], recognition = null, voiceEnabled = false, assistantSpeechGeneration = 0;
  const style = document.createElement("style");
  style.textContent = `
  #tadabburAiLauncher{position:fixed;z-index:9998;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));border:1px solid #e0c47b;border-radius:999px;background:linear-gradient(135deg,#173d2a,#071a12);color:#f8e7b2;padding:13px 17px;box-shadow:0 5px 24px #0008;font:600 15px system-ui;cursor:pointer}
  #tadabburAiPanel{position:fixed;z-index:9999;right:12px;bottom:calc(78px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 24px));height:min(620px,calc(100dvh - 112px));display:none;flex-direction:column;overflow:hidden;border:1px solid #c9aa65;border-radius:20px;background:#10251b;color:#f8f0df;box-shadow:0 12px 45px #0009;font-family:system-ui,sans-serif}
  #tadabburAiPanel.open{display:flex}
  #tadabburAiHeader{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;background:#183b29;border-bottom:1px solid #9d8048}
  #tadabburAiHeader strong{font-size:17px;color:#f1d48f}
  #tadabburAiHeader button{border:1px solid #b99b60;border-radius:10px;background:#10251b;color:#fff;padding:7px 11px;font-size:18px}
  #tadabburAiLang{margin:10px 14px 0;padding:9px;border-radius:10px;background:#f5f0e5;color:#15251b;font-size:15px}
  #tadabburAiMessages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
  .tadabburAiMsg{max-width:92%;padding:11px 13px;border-radius:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px}
  .tadabburAiMsg.bot{align-self:flex-start;background:#254333;border:1px solid #6e805d}
  .tadabburAiMsg.user{align-self:flex-end;background:#5b4b2a;border:1px solid #c2a45d}
  #tadabburAiForm{padding:12px;border-top:1px solid #7f6b43;display:grid;grid-template-columns:1fr auto;gap:8px}
  #tadabburAiInput{min-width:0;resize:none;min-height:48px;max-height:110px;border-radius:12px;border:1px solid #a88d55;padding:11px;background:#f8f4ea;color:#17231b;font:16px system-ui}
  #tadabburAiActions{display:flex;gap:7px;grid-column:1/-1}
  #tadabburAiActions button{flex:1;border:1px solid #c6a967;border-radius:12px;padding:11px;background:#1c5035;color:#fff;font-size:15px;font-weight:600}
  #tadabburAiActions button:disabled{opacity:.55}
  #tadabburAiNote{padding:0 14px 10px;color:#c9c2af;font-size:11px;line-height:1.5}
  @media(max-width:600px){#tadabburAiPanel{right:8px;width:calc(100vw - 16px);height:min(70dvh,620px);bottom:calc(76px + env(safe-area-inset-bottom))}#tadabburAiLauncher{right:12px;bottom:calc(12px + env(safe-area-inset-bottom))}}
  `;
  document.head.appendChild(style);
  const launcher = document.createElement("button");
  launcher.id = "tadabburAiLauncher"; launcher.type = "button"; launcher.textContent = "✨ AI";
  launcher.lang = "fa-AF";
  launcher.setAttribute("aria-label","راهنمای هوشمند قرآن را باز کنید");
  const panel = document.createElement("section"); panel.id = "tadabburAiPanel"; panel.setAttribute("aria-label","راهنمای هوشمند قرآن");
  panel.innerHTML = '<div id="tadabburAiHeader"><strong id="tadabburAiTitle"></strong><div style="display:flex;gap:6px"><button type="button" id="tadabburAiAudio" aria-label="صدای دری راهنمای هوشمند را فعال کنید">🔊 صدا</button><button type="button" id="tadabburAiClose" aria-label="راهنمای هوشمند را ببندید">×</button></div></div><select id="tadabburAiLang" aria-label="زبان راهنمای هوشمند"><option value="en">English</option><option value="fa">فارسی</option><option value="prs">دری</option><option value="ar">العربية</option><option value="ru">Русский</option></select><div id="tadabburAiMessages" role="log" aria-live="polite"></div><form id="tadabburAiForm"><textarea id="tadabburAiInput" rows="2" aria-label="پرسش خود را بنویسید"></textarea><div id="tadabburAiActions"><button type="button" id="tadabburAiVoice"></button><button type="submit" id="tadabburAiSend"></button></div></form><div id="tadabburAiNote">Answers are educational guidance, not a replacement for a qualified scholar. Exact Quran text should be checked in the Quran reader.</div>';
  document.body.append(launcher,panel);
  const $ = id => document.getElementById(id);
  const messages = $("tadabburAiMessages");
  function addMessage(text, who) { const el=document.createElement("div"); el.className="tadabburAiMsg "+who; el.textContent=text; messages.appendChild(el); messages.scrollTop=messages.scrollHeight; return el; }
  function speak(text) {
    if (!voiceEnabled) return;
    const generation=++assistantSpeechGeneration;
    // Dari answers always go through the shared female Dari voice layer
    // (cloud Dari voice when deployed, best device voice otherwise).
    if (language === "prs" && window.TadabburTranslationVoice?.speakText) {
      window.TadabburTranslationVoice.speakText(text);
      return;
    }
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const voices = synth.getVoices?.() || [];
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const wanted = LANGS[language].voice;
    const base = wanted.split("-")[0].toLowerCase();
    const matching = voices.filter(v => v.lang.toLowerCase() === wanted.toLowerCase() || v.lang.toLowerCase().startsWith(base + "-"));
    const voice = matching.find(v => /premium|enhanced|natural|neural|siri/i.test(v.name)) || matching[0] || null;
    u.lang = voice?.lang || wanted;
    if (voice) u.voice = voice;
    u.rate = 0.88;
    u.pitch = 1.02;
    u.volume = 1;
    synth.resume();
    synth.speak(u);
  }
  function enableVoice() {
    if (!("speechSynthesis" in window) && !window.TadabburTranslationVoice) {
      addMessage(LANGS[language].unsupported, "bot");
      return;
    }
    voiceEnabled = true;
    $("tadabburAiAudio").textContent = "🔊 صدا فعال است";
    /* Dari answers use the shared voice layer, which supersedes any
     * current speech itself; cancelling speechSynthesis here chopped
     * the guide voice when both were active. Prime iOS audio inside
     * this tap instead. */
    window.TadabburTranslationVoice?.prime?.();
    if (language !== "prs") {
      const synth = window.speechSynthesis;
      synth?.cancel?.();
      synth?.resume?.();
    }
    speak(LANGS[language].hello);
    if (language === "prs" && !window.TadabburTranslationVoice) {
      addMessage("سامانهٔ صدای مشترک هنوز بارگذاری نشده است.", "bot");
    }
  }
  function renderLanguage(reset=false) {
    const cfg=LANGS[language]; $("tadabburAiTitle").textContent=cfg.title; $("tadabburAiInput").placeholder=cfg.placeholder; $("tadabburAiSend").textContent=cfg.send; $("tadabburAiVoice").textContent="🎙 "+cfg.listen; $("tadabburAiLang").value=language;
    panel.dir=(language==="ar"||language==="fa"||language==="prs")?"rtl":"ltr";
    if(reset){messages.innerHTML="";addMessage(cfg.hello,"bot");}
  }
  launcher.addEventListener("click",()=>{panel.classList.add("open");renderLanguage(!messages.children.length);enableVoice();$("tadabburAiInput").focus();});
  $("tadabburAiAudio").addEventListener("click",enableVoice);
  $("tadabburAiClose").addEventListener("click",()=>{
    assistantSpeechGeneration++;
    if(recognition){try{recognition.stop();}catch(_){}recognition=null;}
    window.TadabburTranslationVoice?.cancel?.();
    window.speechSynthesis?.cancel?.();
    panel.classList.remove("open");
  });
  $("tadabburAiLang").addEventListener("change",e=>{language=e.target.value;history=[];renderLanguage(true);if(voiceEnabled)speak(LANGS[language].hello);});
  document.addEventListener("tadabbur:languagechange",e=>{
    if(LANGS[e.detail?.language]){
      language=e.detail.language;
      history=[];
      assistantSpeechGeneration++;
      window.TadabburTranslationVoice?.cancel?.();
      window.speechSynthesis?.cancel?.();
      renderLanguage(true);
      if(voiceEnabled)speak(LANGS[language].hello);
    }
  });
  $("tadabburAiVoice").addEventListener("click",()=>{
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){addMessage(LANGS[language].unsupported,"bot");return;}
    if(recognition){recognition.stop();recognition=null;return;}
    recognition=new SpeechRecognition(); recognition.lang=language==="prs"?"fa-IR":LANGS[language].voice; recognition.interimResults=false; recognition.maxAlternatives=1; recognition.continuous=false;
    recognition.onresult=e=>{
      if(!panel.classList.contains("open"))return;
      $("tadabburAiInput").value=e.results[0][0].transcript;
      $("tadabburAiInput").focus();
      window.setTimeout(()=>{
        if(panel.classList.contains("open")&&$("tadabburAiInput").value.trim()) $("tadabburAiForm").requestSubmit();
      },350);
    };
    recognition.onerror=()=>addMessage(LANGS[language].unsupported,"bot");
    recognition.onend=()=>{recognition=null;}; recognition.start();
  });
  $("tadabburAiForm").addEventListener("submit",async e=>{
    e.preventDefault(); const input=$("tadabburAiInput"); const message=input.value.trim(); if(!message)return;
    input.value=""; addMessage(message,"user");
    const normalized = value => String(value||"").normalize("NFKD").replace(/\p{M}/gu,"").replace(/ـ/g,"").replace(/ٱ/g,"ا").replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/ة/g,"ه").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
    const commandText = normalized(message);
    const asksToPlay = /(?:پخش|بخوان|تلاوت|play|recite|تشغيل)/i.test(commandText);
    const surahSelect = document.getElementById("surah");
    let requestedSurah = null;
    if (asksToPlay && surahSelect) {
      for (const option of Array.from(surahSelect.options)) {
        const label = normalized(option.textContent);
        const arabicName = normalized(label.split("(")[0].replace(/^\d+\s*/,"").replace(/^ـ\s*/,""));
        const englishName = normalized(label.split("(")[1]?.replace(")","") || "");
        if ((arabicName && commandText.includes(arabicName)) ||
            (englishName && commandText.includes(englishName))) {
          requestedSurah = Number(option.value);
          break;
        }
      }
    }
    if (requestedSurah) {
      const chosenOption = Array.from(surahSelect.options).find(option => Number(option.value) === requestedSurah);
      const chosenName = chosenOption?.textContent.replace(/^\d+\s*ـ\s*/,"").split("(")[0].trim() || "سوره";
      const reply = language==="prs" ? "چشم، سورهٔ "+chosenName+" را پخش می‌کنم." :
        language==="fa" ? "حتماً، تلاوت سوره را آغاز می‌کنم." :
        language==="ar" ? "حسنًا، سأبدأ بتلاوة السورة." :
        language==="ru" ? "Хорошо, начинаю чтение суры." : "Certainly. Starting the surah.";
      addMessage(reply,"bot"); speak(reply);
      window.dispatchEvent(new CustomEvent("tadabbur:play-surah",{detail:{surah:requestedSurah}}));
      return;
    }
    const pending=addMessage(LANGS[language].working,"bot"); $("tadabburAiSend").disabled=true;
    try{
      const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,language,history})});
      const data=await response.json(); pending.remove();
      if(!response.ok){addMessage(data.message||LANGS[language].error,"bot");return;}
      addMessage(data.answer,"bot"); history.push({role:"user",content:message},{role:"assistant",content:data.answer}); history=history.slice(-8);
      speak(data.answer);
    }catch{pending.remove();addMessage(LANGS[language].error,"bot");}
    finally{$("tadabburAiSend").disabled=false;input.focus();}
  });
  // Blind-guide mode: loaded from here so index.html needs no change.
  // It only adds its own button/panel and Dari labels; it does not touch
  // the player, TV/device connection, or any signalling code.
  if (!window.TadabburDariGuide) {
    const guideScript = document.createElement("script");
    const currentSrc = document.currentScript?.src || "";
    guideScript.src = currentSrc
      ? currentSrc.replace(/quran-assistant\.js(\?.*)?$/, "dari-voice-guide.js?v=24")
      : "dari-voice-guide.js?v=24";
    guideScript.defer = true;
    document.body.appendChild(guideScript);
  }
  renderLanguage(false);
})();
