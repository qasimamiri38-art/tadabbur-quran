(() => {
  "use strict";
  if (window.__tadabburRealtimeInstalled) return;
  window.__tadabburRealtimeInstalled = true;
  const TOKEN_URL = "https://qwneuagotrskouuwikak.supabase.co/functions/v1/quran-realtime-token";
  const LANGS = {
    prs:{label:"دری",dir:"rtl",voice:"Speak natural Afghan Dari in a warm, gentle, feminine-sounding style."},
    fa:{label:"فارسی",dir:"rtl",voice:"Speak natural Iranian Persian."},
    ar:{label:"العربية",dir:"rtl",voice:"Speak clear Modern Standard Arabic."},
    en:{label:"English",dir:"ltr",voice:"Speak clear natural English."},
    ru:{label:"Русский",dir:"ltr",voice:"Speak clear natural Russian."}
  };
  const LIVE_LANGUAGE_KEY = "tadabburLiveLanguage";
  let lang = "prs";
  try {
    const savedVoiceLanguage = localStorage.getItem(LIVE_LANGUAGE_KEY);
    if (savedVoiceLanguage && LANGS[savedVoiceLanguage]) lang = savedVoiceLanguage;
  } catch (_) {}

  let pc = null, dc = null, localStream = null, connected = false, busy = false, reconnectTimer = null;
  let connectionGeneration = 0;
  const style = document.createElement("style");
  style.textContent = `
  #tqLiveLaunch{position:fixed;z-index:10000;left:14px;bottom:calc(16px + env(safe-area-inset-bottom));border:1px solid #d8b66b;border-radius:999px;padding:13px 17px;background:linear-gradient(135deg,#b28b42,#f0d58e);color:#10251b;font:700 15px system-ui;box-shadow:0 6px 24px #0008}
  #tqLivePanel{position:fixed;z-index:10001;inset:0;background:#0b1711;color:#f7f0df;display:none;flex-direction:column;font-family:system-ui,sans-serif}
  #tqLivePanel.open{display:flex}
  #tqLiveTop{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:#173b29;border-bottom:1px solid #b99a58}
  #tqLiveTop strong{color:#f1d48f;font-size:17px}
  #tqLiveTop button,#tqLiveTools button{border:1px solid #b99a58;border-radius:12px;padding:9px 12px;background:#10251b;color:#fff;font-size:14px}
  #tqLiveLang{margin:10px 14px;padding:10px;border-radius:12px;background:#f5f0e5;color:#17251c;font-size:15px}
  #tqLiveState{text-align:center;color:#e4c77f;font-size:13px;padding:6px}
  #tqLiveOrb{width:104px;height:104px;border-radius:50%;margin:16px auto 8px;background:radial-gradient(circle at 35% 30%,#f4dfaa,#b28b42 55%,#274c36 75%);box-shadow:0 0 0 10px #d8b66b18,0 0 38px #d8b66b55;display:grid;place-items:center;font-size:38px}
  #tqLiveOrb.active{animation:tqPulse 1.7s ease-in-out infinite}
  @keyframes tqPulse{50%{transform:scale(1.07);box-shadow:0 0 0 18px #d8b66b10,0 0 55px #d8b66b88}}
  #tqLiveMessages{flex:1;min-height:80px;overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:10px}
  .tqLiveMsg{max-width:90%;padding:11px 14px;border-radius:16px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}
  .tqLiveMsg.user{align-self:flex-end;background:#59492b;border:1px solid #ad8f51}
  .tqLiveMsg.bot{align-self:flex-start;background:#203e2d;border:1px solid #55785b}
  #tqLiveTools{display:flex;gap:8px;align-items:center;padding:10px 14px;flex-wrap:wrap;border-top:1px solid #594b31}
  #tqLiveTools button.primary{background:#c6a45e;color:#14251a;font-weight:700}
  #tqLiveTextForm{display:flex;gap:8px;padding:10px 14px calc(12px + env(safe-area-inset-bottom))}
  #tqLiveText{flex:1;min-width:0;resize:none;border-radius:14px;padding:12px;background:#f8f4ea;color:#17251c;font:16px system-ui;border:1px solid #b99a58}
  #tqLiveSend{border:1px solid #d8b66b;border-radius:14px;padding:10px 16px;background:#1c5035;color:white;font-weight:700}
  #tqLivePreview{max-width:110px;max-height:90px;border-radius:10px;display:none}
  #tqLiveRemoteAudio{display:none}
  @media(min-width:720px){#tqLivePanel{inset:3vh max(calc((100vw - 760px)/2),18px);border:1px solid #b99a58;border-radius:24px;box-shadow:0 20px 80px #000b}#tqLiveTop{border-radius:24px 24px 0 0}}
  `;
  document.head.appendChild(style);
  const launch = document.createElement("button");
  launch.id="tqLiveLaunch"; launch.type="button"; launch.textContent="🎙 گفت‌وگوی زنده";
  launch.setAttribute("aria-label","گفت‌وگوی زنده با راهنمای قرآن");
  const panel=document.createElement("section"); panel.id="tqLivePanel"; panel.setAttribute("aria-label","گفت‌وگوی زنده تدبر القرآن");
  panel.innerHTML = '<div id="tqLiveTop"><strong>✨ راهنمای هوشمند تدبر القرآن</strong><button id="tqLiveClose" type="button">بستن ×</button></div><select id="tqLiveLang" aria-label="زبان گفتگو"><option value="prs">دری</option><option value="fa">فارسی</option><option value="ar">العربية</option><option value="en">English</option><option value="ru">Русский</option></select><div id="tqLiveState">برای آغاز، دکمهٔ اتصال را بزنید.</div><div id="tqLiveOrb">۞</div><div id="tqLiveMessages" aria-live="polite"></div><div id="tqLiveTools"><button id="tqLiveConnect" class="primary" type="button">🎧 آغاز گفتگو</button><button id="tqLiveAudioEnable" type="button">🔊 فعال‌کردن صدا</button><button id="tqLiveStop" type="button" disabled>پایان گفتگو</button><button id="tqLiveImage" type="button">📷 فرستادن عکس</button><input id="tqLiveFile" type="file" accept="image/*" capture="environment" hidden><img id="tqLivePreview" alt="پیش‌نمایش تصویر"></div><form id="tqLiveTextForm"><textarea id="tqLiveText" rows="1" placeholder="پیام خود را بنویسید…"></textarea><button id="tqLiveSend" type="submit">ارسال</button></form><audio id="tqLiveRemoteAudio" autoplay playsinline></audio>';
  document.body.append(launch,panel);
  const $=id=>document.getElementById(id);
  const messages=$("tqLiveMessages");
  function status(t){$("tqLiveState").textContent=t;}
  function add(text,who){if(!text)return;const el=document.createElement("div");el.className="tqLiveMsg "+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;}
  function sendEvent(obj){if(dc&&dc.readyState==="open")dc.send(JSON.stringify(obj));}
  function ensureRemoteAudioPlaying(stream) {
    const audio=$("tqLiveRemoteAudio");
    if(!audio)return;
    audio.muted=false;
    audio.volume=1;
    if(stream && audio.srcObject!==stream)audio.srcObject=stream;
    const attempts=[0,150,500,1200];
    attempts.forEach(delay=>window.setTimeout(()=>{
      if(audio.srcObject)audio.play().catch(()=>{
        status("برای شنیدن پاسخ، دکمهٔ «فعال‌کردن صدا» را لمس کنید.");
      });
    },delay));
  }
  async function prepareNativeVoiceSession() {
    const handler=window.webkit?.messageHandlers?.tadabburAudioSession;
    if(!handler)return;
    let result;
    try {
      result=await handler.postMessage("prepareForVoiceCapture");
    } catch (error) {
      throw new Error("اپ iOS حالت ضبط میکروفون را فعال نکرد. اپ را ببندید و دوباره باز کنید؛ اگر از نسخهٔ بومی استفاده می‌کنید، باید با نسخهٔ تازه ساخته شود.");
    }
    if(result?.ok===false){
      throw new Error(result.message||"تنظیم صدای میکروفون در اپ iOS ناموفق بود.");
    }
  }
  async function requestMicrophone() {
    const request=constraints=>navigator.mediaDevices.getUserMedia(constraints);
    try {
      return await request({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
    } catch (error) {
      if(!/AudioSession category is not compatible with audio capture/i.test(error.message||""))throw error;
      status("در حال آزادکردن صدای قبلی؛ دوباره میکروفون را آماده می‌کنم…");
      await new Promise(resolve=>window.setTimeout(resolve,800));
      return await request({audio:true});
    }
  }
  function instructions(){return "You are the warm, patient Quran guide inside Tadabbur Al-Quran. "+LANGS[lang].voice+" Stay in the selected language unless asked to switch. Speak conversationally and concisely. Help with Quranic themes and reflection. Never invent Quran verses, hadith, references, translations, or scholarly attributions. Distinguish explanations from exact Quran text and named tafsir. If you cannot verify exact wording, say so and guide the user to the app Quran reader. Do not issue definitive fatwas; suggest a qualified trusted scholar for personal rulings. Describe images only when actually provided.";}
  async function connect(){
    if(connected||busy)return; busy=true; $("tqLiveConnect").disabled=true; status("در حال اتصال امن و آماده‌سازی میکروفون…");
    window.TadabburTranslationVoice?.cancel?.();
    window.speechSynthesis?.cancel?.();
    document.querySelectorAll("audio, video").forEach(media=>{
      if(media.id!=="tqLiveRemoteAudio")media.pause();
    });
    const generation=++connectionGeneration;
    let attemptStream=null;
    try{
      if (!window.isSecureContext) throw new Error("برای استفاده از میکروفون، اپ را با آدرس امن HTTPS باز کن.");
      if (!("RTCPeerConnection" in window)) throw new Error("این مرورگر گفت‌وگوی صوتی را پشتیبانی نمی‌کند. اپ را در Safari به‌روز باز کن.");
      // Microphone is best-effort: on iPhone the audio session often refuses
      // capture. Never block the whole guide on it (Qasim, 2026-12-25):
      // connect anyway so he can type and still hear the spoken reply.
      let micReady=false;
      try {
        await prepareNativeVoiceSession();
        if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function") {
          localStream = await requestMicrophone();
        } else if (typeof navigator.webkitGetUserMedia === "function") {
          localStream = await new Promise((resolve, reject) => navigator.webkitGetUserMedia({ audio: true }, resolve, reject));
        }
        micReady=Boolean(localStream);
      } catch (micError) {
        localStream=null;
        status("میکروفون فعال نشد؛ بدون میکروفون وصل می‌شوم. پیام بنویسید، پاسخ را با صدا می‌شنوید.");
      }
      attemptStream=localStream;
      if(generation!==connectionGeneration){
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
        return;
      }
      const tokenResponse=await fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({language:lang})});
      if(generation!==connectionGeneration){
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
        return;
      }
      let tokenData;
      try { tokenData=await tokenResponse.json(); } catch (_) { throw new Error("خدمات گفت‌وگوی زنده پاسخ معتبر برنگرداند."); }
      if(generation!==connectionGeneration){
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
        return;
      }
      if(!tokenResponse.ok||!tokenData.value)throw new Error(tokenData.message||"کلید اتصال آماده نیست. تنظیمات سرور را بررسی کنید.");
      const currentPc=new RTCPeerConnection({
        iceServers:[{urls:"stun:stun.l.google.com:19302"}]
      });
      pc=currentPc;
      $("tqLiveRemoteAudio").srcObject=null;
      currentPc.ontrack=e=>{
        if(pc!==currentPc)return;
        const stream=e.streams?.[0]||(e.track?new MediaStream([e.track]):null);
        ensureRemoteAudioPlaying(stream);
      };
      if(attemptStream){attemptStream.getTracks().forEach(track=>currentPc.addTrack(track,attemptStream));}
      else{currentPc.addTransceiver("audio",{direction:"recvonly"});}
      dc=currentPc.createDataChannel("oai-events");
      const currentDc=dc;
      currentDc.onopen=()=>{if(dc!==currentDc||pc!==currentPc)return;connected=true;busy=false;$("tqLiveConnect").disabled=true;$("tqLiveStop").disabled=false;$("tqLiveOrb").classList.add("active");status(micReady?"وصل شدی؛ صحبت کن، من گوش می‌دهم.":"وصل شدی؛ پیام بنویس، پاسخ را با صدا می‌شنوی.");sendEvent({type:"session.update",session:{type:"realtime",instructions:instructions(),output_modalities:["audio"],audio:{output:{voice:"shimmer"}}}});};
      currentDc.onmessage = e => {
  if (dc !== currentDc || pc !== currentPc) return;

  let d;
  try {
    d = JSON.parse(e.data);
  } catch (error) {
    console.error("Invalid Realtime event:", e.data);
    return;
  }

  console.log("Tadabbur voice event:", d.type, d);

  if (d.type === "input_audio_buffer.speech_started") {
    status("صدایت را می‌شنوم…");
  }

  if (d.type === "input_audio_buffer.speech_stopped") {
    status("در حال پاسخ‌گویی…");
  }

  if (
    d.type === "response.output_audio_transcript.done" &&
    d.transcript
  ) {
    add(d.transcript, "bot");
  }

  if (
    d.type === "response.output_text.done" &&
    d.text
  ) {
    add(d.text, "bot");
  }

  if (
    d.type === "conversation.item.input_audio_transcription.completed" &&
    d.transcript
  ) {
    add(d.transcript, "user");
  }

  if (d.type === "error") {
    console.error("Realtime error:", d.error);
    status(d.error?.message || "در گفتگو خطایی رخ داد.");
  }

  if (d.type === "response.done") {
    status("گوش می‌دهم؛ هر وقت خواستی صحبت کن.");
  }
};
      currentPc.onconnectionstatechange=()=>{
        if(pc!==currentPc)return;
        if(currentPc.connectionState==="failed"){
          if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null;}
          status("اتصال صوتی قطع شد. دوباره وصل شو.");
          disconnect();
        }else if(currentPc.connectionState==="disconnected"){
          if(reconnectTimer)clearTimeout(reconnectTimer);
          reconnectTimer=setTimeout(()=>{
            if(pc===currentPc&&currentPc.connectionState==="disconnected"){status("اتصال موقت قطع شد. دوباره وصل شو.");disconnect();}
          },3000);
        }else if(currentPc.connectionState==="connected"&&reconnectTimer){
          clearTimeout(reconnectTimer);reconnectTimer=null;
        }
      };
      if(generation!==connectionGeneration)return;
      const offer=await currentPc.createOffer(); await currentPc.setLocalDescription(offer);
      if(generation!==connectionGeneration){
        currentPc.close();
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
        return;
      }
      const sdpResponse=await fetch("https://api.openai.com/v1/realtime/calls",{method:"POST",headers:{"Authorization":"Bearer "+tokenData.value,"Content-Type":"application/sdp"},body:offer.sdp});
      if(generation!==connectionGeneration){
        currentPc.close();
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
        return;
      }
      if(!sdpResponse.ok)throw new Error("اتصال صوتی برقرار نشد ("+sdpResponse.status+").");
      await currentPc.setRemoteDescription({type:"answer",sdp:await sdpResponse.text()});
      if(generation!==connectionGeneration){
        currentPc.close();
        attemptStream?.getTracks().forEach(track=>track.stop());
        if(localStream===attemptStream)localStream=null;
      }
    }catch(e){
      if(generation!==connectionGeneration)return;
      busy=false;disconnect();
      let message=e.message||"اتصال برقرار نشد.";
      if(e.name==="NotAllowedError"||e.name==="PermissionDeniedError"){
        message="اجازهٔ میکروفون گرفته نشده است. Safari را باز کنید و Settings > Safari > Microphone را برای این سایت Allow کنید.";
      }else if(/AudioSession category is not compatible with audio capture/i.test(message)){
        message="حالت صدای iOS هنوز روی پخش تنظیم است و میکروفون را نمی‌پذیرد. پخش تلاوت/AirPlay را متوقف کنید و سایت را در Safari باز کنید. اگر در اپ نصب‌شده هستید، اپ باید با اتصال تازهٔ audio session دوباره ساخته شود.";
      }else if(e.name==="NotFoundError"){
        message="میکروفون در این دستگاه پیدا نشد.";
      }else if(e.name==="NotReadableError"){
        message="میکروفون توسط برنامهٔ دیگری استفاده می‌شود. اپ را ببندید و دوباره تلاش کنید.";
      }
      status(message);
    }
  }
  function disconnect(){
    connectionGeneration++;
    connected=false;busy=false;
    if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null;}
    if(dc){try{dc.close();}catch{}dc=null;}
    if(pc){try{pc.close();}catch{}pc=null;}
    if(localStream){localStream.getTracks().forEach(t=>t.stop());localStream=null;}
    $("tqLiveConnect").disabled=false;$("tqLiveStop").disabled=true;$("tqLiveOrb").classList.remove("active");
    if($("tqLiveRemoteAudio").srcObject){$("tqLiveRemoteAudio").srcObject.getTracks().forEach(t=>t.stop());$("tqLiveRemoteAudio").srcObject=null;}
  }
  function sendText(text){if(!connected){status("اول گفت‌وگوی زنده را آغاز کن.");return;}add(text,"user");sendEvent({type:"conversation.item.create",item:{type:"message",role:"user",content:[{type:"input_text",text}]}});sendEvent({type:"response.create",response:{output_modalities:["audio"]}});}
  launch.addEventListener("click",()=>{panel.classList.add("open");$("tqLiveLang").value=lang;});
  $("tqLiveClose").addEventListener("click",()=>{disconnect();panel.classList.remove("open");});
  $("tqLiveConnect").addEventListener("click",connect);
  $("tqLiveAudioEnable").addEventListener("click",()=>{
    const audio=$("tqLiveRemoteAudio");
    if(!audio.srcObject){status("اول گفتگو را آغاز کنید تا صدای راهنما آماده شود.");return;}
    audio.muted=false;
    audio.play().then(()=>status("صدای راهنما فعال شد.")).catch(error=>{
      status(error.message||"پخش صدا در این مرورگر اجازه داده نشد.");
    });
  });
  $("tqLiveStop").addEventListener("click",()=>{disconnect();status("گفتگو پایان یافت.");});
  $("tqLiveLang").addEventListener("change",e=>{lang=LANGS[e.target.value]?e.target.value:"prs";try{localStorage.setItem(LIVE_LANGUAGE_KEY,lang);}catch(_){}if(connected)sendEvent({type:"session.update",session:{instructions:instructions()}});});
  $("tqLiveTextForm").addEventListener("submit",e=>{e.preventDefault();const v=$("tqLiveText").value.trim();if(v){$("tqLiveText").value="";sendText(v);}});
  $("tqLiveImage").addEventListener("click",()=>{if(!connected){status("برای فرستادن عکس، اول گفتگو را آغاز کن.");return;}$("tqLiveFile").click();});
  $("tqLiveFile").addEventListener("change",async e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)||file.size>8*1024*1024){status("لطفاً عکس PNG، JPG یا WebP کمتر از ۸ مگابایت انتخاب کن.");e.target.value="";return;}
    const dataUrl=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
    $("tqLivePreview").src=dataUrl;$("tqLivePreview").style.display="block";
    sendEvent({type:"conversation.item.create",item:{type:"message",role:"user",content:[{type:"input_image",image_url:dataUrl},{type:"input_text",text:"لطفاً این تصویر را ببین و دربارهٔ آن به زبان انتخاب‌شده پاسخ بده."}]}});
    sendEvent({type:"response.create",response:{output_modalities:["audio"]}});
    add("📷 تصویر فرستاده شد","user");e.target.value="";
  });
  window.addEventListener("pagehide",disconnect);
})();