/*
 * Foreground prayer-alert playback for Tadabbur Al-Quran.
 * Supports all alert types while the app is open:
 * full = play the selected Adhan to completion;
 * beep = play the selected Adhan recording briefly (14-second default cutoff);
 * vibration = vibrate when the browser/device supports it;
 * silent = show a quiet on-screen reminder;
 * none = do nothing.
 * Background/closed-app delivery still requires a server push scheduler.
 */
(() => {
  "use strict";

  const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const TIMES_KEY = "tadabburPrayerAutoSetup";
  const SETTINGS_KEY = "tadabburAdhanSettings";
  const LOCATION_KEY = "tadabburSmartAdhanLocations";
  const FIRED_KEY = "tadabburShortAdhanLastFired";
  const GLOBAL_KEY = "tadabburAdhanGlobalSettings";
  const PRAYER_NAMES = { Fajr: "صبح", Dhuhr: "ظهر", Asr: "عصر", Maghrib: "مغرب", Isha: "عشا" };
  const VOICE_NAMES = { madinah: "مدینه", makkah: "مکه", istanbul: "استانبول", alaqsa: "مسجدالاقصی", abdulrahman: "عبدالرحمن اندونیزی" };
  // First-pass short alert cutoff. Reciter pacing varies, so verify this
  // against the selected recordings before treating it as an exact two-Takbir clip.
  const SHORT_ADHAN_SECONDS = 14;
  const SHORT_ADHAN_SECONDS_BY_SOUND = {};

  const audioFiles = {
    madinah: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_(أذان_الحرم_المدني_-_المدينة_المنورة).mp3",
    makkah: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_(علي_بن_أحمد_ملا_-_الحرم_المكي).mp3",
    istanbul: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Turkey_1_(أذان_تركيا).mp3",
    alaqsa: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Al_Aqsa_-_Jerusalem_(أذان_المسجد_الأقصى_-_القدس).mp3",
    indonesia: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Indonesia_(أذان_إندونيسيا).mp3",
    abdulrahman: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Indonesia_(أذان_إندونيسيا).mp3"
  };

  const fajrFiles = {
    madinah: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Fajr_Al_Haram_Al_Madani_(أذان_الفجر_الحرم_المدني).mp3",
    makkah: "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Fajr_Al_Haram_Al_Maki_(أذان_الفجر_الحرم_المكي).mp3",
    istanbul: "https://konyacami.com/ses_dosya/saba-makamindasabah-ezan-abdulkadir-sehitoglu.mp3"
  };

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || "{}") || {}; }
    catch { return {}; }
  }

  const audio = new Audio();
  audio.preload = "none";
  audio.playsInline = true;
  let unlocked = false;
  let unlockPending = false;
  let audioContext = null;
  const SILENT_AUDIO_URL = "data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
  let stopTimer = null;
  let statusNode = null;
  let settingsToggle = null;

  function updateDiagnostic() {
    const node = document.getElementById("adhanDiagnostic");
    if (!node) return;
    const master = currentMasterSettings();
    const record = effectiveRecord();
    const typeNames = { full: "اذان کامل", beep: "اعلان کوتاه", vibration: "لرزش", silent: "بی‌صدا", none: "بدون اعلان" };
    node.textContent = "تشخیص: صدا " + (unlocked ? "آماده است" : "هنوز آماده نیست؛ یک بار صفحه را لمس کنید") +
      " · اذان خودکار " + (master.enabled ? "روشن" : "خاموش") +
      " · نوع: " + (typeNames[master.type] || master.type) +
      " · مؤذن: " + (VOICE_NAMES[master.sound] || master.sound) +
      " · اوقات ذخیره‌شده: " + (record.date || "ندارد");
  }

  function status(message) {
    if (statusNode) statusNode.textContent = message;
    const main = document.getElementById("adhanMainStatus");
    if (main) main.textContent = message;
    syncAdhanControls();
    updateDiagnostic();
  }

  function adhanActuallyPlaying() {
    return !audio.paused && !audio.ended && !!audio.getAttribute("src") &&
      audio.getAttribute("src") !== SILENT_AUDIO_URL;
  }

  // The stop button and any «در حال پخش است» wording must match reality:
  // a manual/test play before prayer time, an iOS pause on lock, or a
  // finished file must never leave a stale "playing" status on screen.
  function syncAdhanControls() {
    const stopButton = document.getElementById("adhanStopNow");
    if (stopButton) stopButton.hidden = !adhanActuallyPlaying();
  }

  function refreshTruthfulStatus() {
    syncAdhanControls();
    if (adhanActuallyPlaying()) return;
    adhanPlayingPrayer = null;
    const main = document.getElementById("adhanMainStatus");
    const text = main ? main.textContent || "" : "";
    if (text.includes("در حال پخش")) {
      const info = nextPrayerInfo();
      status(info && info.at
        ? "اذانی در حال پخش نیست؛ نماز بعدی " + (PRAYER_NAMES[info.prayer] || info.prayer) +
          " ساعت " + String(info.time).slice(0, 5) + " است."
        : "اذانی در حال پخش نیست؛ برای شنیدن اذان، دکمهٔ «پخش اذان» را لمس کنید.");
    }
  }

  // Prime the SAME HTMLAudioElement used for Adhan playback from the first
  // real user gesture. An AudioContext-only unlock does not reliably unlock
  // HTMLAudioElement playback on iOS Safari.
  let primeGeneration = 0;
  function primeAudioFromGesture() {
    if (unlocked || unlockPending) return;
    unlockPending = true;
    const generation = ++primeGeneration;
    try {
      audio.pause();
      audio.muted = true;
      audio.src = SILENT_AUDIO_URL;
      audio.load();
      const request = audio.play();
      if (request && typeof request.then === "function") {
        request.then(() => {
          unlocked = true;
          unlockPending = false;
          // A real Adhan may have started from the same tap while the
          // silent prime was pending; never pause or clear that playback.
          if (generation !== primeGeneration) return;
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
          audio.removeAttribute("src");
          audio.load();
          const button = document.getElementById("shortAdhanUnlock");
          if (button) button.textContent = "✓ پخش اذان برای این نوبت بازشدن برنامه آماده است";
          status("صدای برنامه با اولین لمس فعال شد؛ تنظیمات انتخاب‌شدهٔ پنج نماز حفظ می‌شود.");
          checkPrayerTimes(true);
        }).catch((error) => {
          unlockPending = false;
          if (generation !== primeGeneration) return;
          audio.muted = false;
          audio.removeAttribute("src");
          audio.load();
          status("مرورگر هنوز اجازهٔ پخش صدا نداده است؛ یک بار دیگر صفحه را لمس کن.");
          console.warn("Adhan audio unlock failed:", error);
        });
      } else {
        audio.muted = false;
        unlocked = true;
        unlockPending = false;
        checkPrayerTimes();
      }
    } catch (error) {
      audio.muted = false;
      unlockPending = false;
      status("فعال‌سازی صدای برنامه انجام نشد؛ صفحه را یک بار لمس کن.");
      console.warn("Adhan audio unlock failed:", error);
    }
  }

  function addUnlockButton() {
    const panel = document.getElementById("adhanSettings");
    if (!panel) return;

    // Restore the collapse/expand control independently from audio setup.
    const heading = panel.querySelector("h2");
    let toggle = document.getElementById("adhanSettingsToggle");
    if (!toggle) {
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.id = "adhanSettingsToggle";
      toggle.className = "secondary";
      toggle.style.cssText = "display:block;width:100%;margin:10px 0;";
      toggle.setAttribute("aria-expanded", "true");
      if (heading && heading.nextSibling) panel.insertBefore(toggle, heading.nextSibling);
      else panel.insertBefore(toggle, panel.firstChild);
    }

    const collapseStyleId = "adhanSettingsCollapseStyle";
    if (!document.getElementById(collapseStyleId)) {
      const style = document.createElement("style");
      style.id = collapseStyleId;
      style.textContent = "#adhanSettings.adhan-collapsed > :not(h2):not(#adhanSettingsToggle){display:none!important}";
      document.head.appendChild(style);
    }

    if (panel.dataset.adhanToggleBound !== "true") panel.classList.add("adhan-collapsed");
    const syncToggleLabel = () => {
      const collapsed = panel.classList.contains("adhan-collapsed");
      toggle.textContent = collapsed ? "+ بازکردن تنظیمات" : "− بستن تنظیمات";
      toggle.setAttribute("aria-expanded", String(!collapsed));
    };
    if (panel.dataset.adhanToggleBound !== "true") {
      toggle.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        panel.classList.toggle("adhan-collapsed");
        syncToggleLabel();
      });
      panel.dataset.adhanToggleBound = "true";
    }
    syncToggleLabel();

    if (!document.getElementById("shortAdhanUnlock")) {
      const button = document.createElement("button");
      button.type = "button";
      button.id = "shortAdhanUnlock";
      button.className = "secondary";
      button.textContent = "🔊 فعال‌سازی پخش اذان هنگام بازبودن اپ";
      button.addEventListener("click", () => {
        primeAudioFromGesture();
      });
      panel.appendChild(button);
    }

    if (!document.getElementById("saveAdhanOffline")) {
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.id = "saveAdhanOffline";
      saveButton.className = "secondary";
      saveButton.style.cssText = "display:block;width:100%;margin:10px 0;";
      saveButton.textContent = "⬇ ذخیرهٔ صداهای انتخاب‌شده برای پخش آفلاین";
      saveButton.addEventListener("click", async () => {
        if (!("caches" in window) || !("serviceWorker" in navigator)) {
          status("ذخیرهٔ آفلاین در این مرورگر پشتیبانی نمی‌شود.");
          return;
        }
        saveButton.disabled = true;
        let savedCount = 0;
        try {
          const cacheNames = await caches.keys();
          const cache = await caches.open(cacheNames.find(name => name.startsWith("tadabbur-quran-v")) || "tadabbur-quran-v175");
          const uniqueUrls = [...new Set(PRAYERS.map(prayer => {
            const sound = document.getElementById("adhan-sound-" + prayer)?.value || "madinah";
            return selectedSource(prayer, sound);
          }))];
          for (let i = 0; i < uniqueUrls.length; i++) {
            const url = uniqueUrls[i];
            status("در حال ذخیرهٔ فایل اذان " + (i + 1) + " از " + uniqueUrls.length + "...");
            let response;
            try { response = await fetch(url, { mode: "cors", cache: "reload" }); }
            catch (_) { response = await fetch(url, { mode: "no-cors", cache: "reload" }); }
            // An opaque response cannot answer iOS range requests and
            // breaks playback; never cache it as if it were saved.
            if (!response || response.type === "opaque" || !response.ok) {
              throw new Error("دریافت فایل صوتی ناموفق بود.");
            }
            await cache.put(url, response.clone());
            savedCount++;
          }
          status("✓ " + savedCount + " فایل صوتی ذخیره شد. اکنون می‌توانی اینترنت را قطع کنی و اذان را آزمایش کنی.");
        } catch (error) {
          status("ذخیرهٔ آفلاین کامل نشد؛ اینترنت را بررسی کن و دوباره تلاش کن. فایل‌های ذخیره‌شدهٔ قبلی باقی می‌مانند.");
          console.warn("Offline Adhan save failed:", error);
        } finally {
          saveButton.disabled = false;
        }
      });
      panel.appendChild(saveButton);
    }

    if (!statusNode) {
      statusNode = document.getElementById("shortAdhanStatus");
      if (!statusNode) {
        statusNode = document.createElement("p");
        statusNode.className = "muted";
        statusNode.id = "shortAdhanStatus";
        statusNode.setAttribute("aria-live", "polite");
        statusNode.textContent = "برای پخش خودکار صدا در وقت نماز، یک‌بار دکمهٔ فعال‌سازی را لمس کن.";
        panel.appendChild(statusNode);
      }
    }

    PRAYERS.forEach(prayer => {
      const type = document.getElementById("adhan-type-" + prayer);
      const sound = document.getElementById("adhan-sound-" + prayer);
      const row = type && type.closest(".adhan-row");
      if (!row || row.querySelector(".adhan-test-button")) return;
      const test = document.createElement("button");
      test.type = "button";
      test.className = "adhan-test-button";
      test.textContent = "▶ آزمایش نوع اعلان";
      test.style.cssText = "grid-column:1/-1;width:100%;margin-top:6px;";
      test.addEventListener("click", async () => {
        const settings = read(SETTINGS_KEY);
        settings[prayer] = settings[prayer] || {};
        settings[prayer].type = type.value;
        settings[prayer].sound = sound ? sound.value : "madinah";
        const enabledControl = document.getElementById("adhan-enabled-" + prayer);
        settings[prayer].enabled = enabledControl
          ? enabledControl.checked
          : settings[prayer].enabled !== false;
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
        catch (error) { console.warn("Could not save tested Adhan settings:", error); }

        // Keep audio.play() directly inside the button's user gesture.
        // Awaiting AudioContext.resume() first can lose iOS Safari's
        // transient user activation and make the test appear unresponsive.
        if (type.value === "full" || type.value === "beep") {
          unlocked = true;
          await playAlert(prayer, settings, true);
          return;
        }

        if (type.value === "silent") {
          if (!("Notification" in window)) {
            status("این مرورگر اعلان محلی را پشتیبانی نمی‌کند؛ برای آزمایش بی‌صدا از اعلان سرور استفاده می‌شود.");
            return;
          }
          try {
            let permission = Notification.permission;
            if (permission === "default") permission = await Notification.requestPermission();
            if (permission !== "granted") {
              status("اجازهٔ اعلان داده نشده است؛ اعلان بی‌صدا آزمایش نشد.");
              return;
            }
            const registration = await navigator.serviceWorker?.ready;
            if (registration?.showNotification) {
              await registration.showNotification("یادآوری نماز " + prayer, {
                body: "این یک آزمایش اعلان بی‌صدای تدبّر القرآن است.",
                tag: "tadabbur-test-" + prayer,
                silent: true,
                icon: "./icon-512.png"
              });
              status("اعلان بی‌صدا برای " + prayer + " فرستاده شد.");
            } else {
              new Notification("یادآوری نماز " + prayer, {
                body: "این یک آزمایش اعلان بی‌صدای تدبّر القرآن است.",
                silent: true
              });
              status("اعلان بی‌صدا برای " + prayer + " نمایش داده شد.");
            }
          } catch (error) {
            status("آزمایش اعلان انجام نشد؛ اجازهٔ اعلان و نصب اپ را بررسی کن.");
            console.warn("Silent notification test failed:", error);
          }
          return;
        }

        if (type.value === "vibration") {
          if (typeof navigator.vibrate === "function") {
            const supported = navigator.vibrate([350, 180, 350]);
            status(supported
              ? "آزمایش لرزش برای " + prayer + " اجرا شد."
              : "این دستگاه لرزش وب را نپذیرفت.");
          } else {
            status("آیفون و Safari در نسخهٔ وب از لرزش پشتیبانی نمی‌کنند؛ این گزینه به اپ بومی نیاز دارد.");
          }
          return;
        }

        await playAlert(prayer, settings, true);
      });
      row.appendChild(test);
    });
  }

  function currentZone() {
    const saved = read(LOCATION_KEY);
    return saved.lastZone || "unknown";
  }

  function prayerDateTime(date, time) {
    const match = String(time || "").match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const result = new Date(date + "T00:00:00");
    result.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return result;
  }

  function selectedSource(prayer, sound) {
    return prayer === "Fajr" && fajrFiles[sound]
      ? fajrFiles[sound]
      : (audioFiles[sound] || audioFiles.madinah);
  }

  function stopCurrentAudio() {
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    audio.pause();
    audio.currentTime = 0;
    audio.removeAttribute("src");
    audio.load();
  }

  // Pause any foreground Quran/reciter audio while the Adhan is playing.
  // Keep each player's exact position so it can continue from the same ayah/time.
  let pausedQuranPlayers = [];
  function pauseQuranPlayersForAdhan() {
    pausedQuranPlayers = Array.from(document.querySelectorAll("audio"))
      .filter(player => player !== audio && !player.paused && !player.ended)
      .map(player => ({ player, time: player.currentTime }))
      .filter(entry => {
        try { entry.player.pause(); return true; }
        catch (_) { return false; }
      });
  }

  function resumeQuranPlayersAfterAdhan() {
    const paused = pausedQuranPlayers;
    pausedQuranPlayers = [];
    resumingQuran = true;
    setTimeout(() => { resumingQuran = false; }, 1500);
    paused.forEach(({ player, time }) => {
      if (!player || !player.isConnected || !player.src) return;
      if (player.dataset && player.dataset.tadabburSuperseded) return;
      try {
        if (Number.isFinite(time) && Math.abs(player.currentTime - time) > 0.75) {
          player.currentTime = time;
        }
        const request = player.play();
        if (request && typeof request.catch === "function") {
          request.catch(() => status("اذان تمام شد؛ برای ادامهٔ تلاوت، دکمهٔ پخش قاری را لمس کن."));
        }
      } catch (_) {
        status("اذان تمام شد؛ برای ادامهٔ تلاوت، دکمهٔ پخش قاری را لمس کن.");
      }
    });
  }

  let adhanPlayingPrayer = null;
  function playAdhan(prayer, item, shortMode, origin) {
    if (!audio.paused && !audio.ended && adhanPlayingPrayer === prayer) {
      return Promise.resolve(true);
    }
    if (!unlocked) {
      status("برای پخش اذان، ابتدا دکمهٔ «فعال‌سازی پخش اذان» را لمس کن.");
      return Promise.resolve(false);
    }

    const sound = item.sound && item.sound !== "mishary" ? item.sound : "madinah";
    primeGeneration++;
    unlockPending = false;
    audio.muted = false;
    pauseQuranPlayersForAdhan();
    stopCurrentAudio();
    // Full Adhan playback must never inherit a loop setting from the page.
    audio.loop = false;
    audio.removeAttribute("loop");
    audio.playbackRate = 1;
    audio.src = selectedSource(prayer, sound);
    audio.load();

    audio.onended = () => {
      adhanPlayingPrayer = null;
      syncAdhanControls();
      if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
      status("اذان نماز " + (PRAYER_NAMES[prayer] || prayer) + " پایان یافت.");
      resumeQuranPlayersAfterAdhan();
    };
    audio.onerror = () => {
      adhanPlayingPrayer = null;
      syncAdhanControls();
      if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
      status("فایل صوتی اذان بارگذاری نشد؛ منبع صدا یا اتصال اینترنت را بررسی کن.");
      resumeQuranPlayersAfterAdhan();
    };

    return audio.play().then(() => {
      adhanPlayingPrayer = prayer;
      if (shortMode) {
        if (stopTimer) clearTimeout(stopTimer);
        stopTimer = setTimeout(() => {
          adhanPlayingPrayer = null;
          audio.pause();
          audio.currentTime = 0;
          stopTimer = null;
          status("نمونهٔ کوتاه اذان نماز " + (PRAYER_NAMES[prayer] || prayer) + " پایان یافت.");
          resumeQuranPlayersAfterAdhan();
        }, (SHORT_ADHAN_SECONDS_BY_SOUND[sound] || SHORT_ADHAN_SECONDS) * 1000);
        status("نمونهٔ کوتاه اذان نماز " + (PRAYER_NAMES[prayer] || prayer) + " در حال پخش است.");
      } else if (origin === "manual") {
        status("اذان " + (VOICE_NAMES[sound] || sound) + " در حال پخش است (پخش دستی).");
      } else if (origin === "test") {
        status("آزمایش اذان نماز " + (PRAYER_NAMES[prayer] || prayer) + " در حال پخش است.");
      } else {
        status("اذان نماز " + (PRAYER_NAMES[prayer] || prayer) + " در حال پخش است.");
      }
      syncAdhanControls();
      return true;
    }).catch((error) => {
      adhanPlayingPrayer = null;
      syncAdhanControls();
      if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
      status("پخش اذان انجام نشد (" + (error && error.name ? error.name : "خطا") + ")؛ دکمهٔ «پخش اذان» را دوباره لمس کن و اینترنت را بررسی کن.");
      resumeQuranPlayersAfterAdhan();
      console.warn("Adhan audio playback failed:", error);
      return false;
    });
  }

  async function playAlert(prayer, settings, testMode) {
    const item = settings[prayer] || {};
    const type = item.type || "full";

    if (type === "none") {
      if (testMode) status("برای " + prayer + " گزینهٔ «بدون اعلان» انتخاب شده است.");
      return true;
    }

    if (type === "full") {
      return await playAdhan(prayer, item, false, testMode ? "test" : "auto");
    }

    if (type === "beep") {
      // Play only the opening two Takbirs from the selected Adhan recording.
      return await playAdhan(prayer, item, true, testMode ? "test" : "auto");
    }

    if (type === "vibration") {
      stopCurrentAudio();
      if (typeof navigator.vibrate === "function") {
        const supported = navigator.vibrate([350, 180, 350]);
        status(supported
          ? "هشدار لرزشی نماز " + prayer + " اجرا شد."
          : "این دستگاه یا مرورگر از لرزش پشتیبانی نمی‌کند.");
      } else {
        status("آیفون و Safari در صفحهٔ وب از فرمان لرزش پشتیبانی نمی‌کنند؛ این گزینه روی آیفون قابل اجرا نیست.");
      }
      return true;
    }

    if (type === "silent") {
      stopCurrentAudio();
      status("🔔 یادآوری بی‌صدای نماز " + prayer + "؛ وقت نماز رسید.");
      const banner = document.getElementById("adhanSilentReminder") || document.createElement("div");
      banner.id = "adhanSilentReminder";
      banner.setAttribute("role", "status");
      banner.style.cssText = "position:sticky;top:8px;z-index:9999;margin:10px 0;padding:14px;border:1px solid #d8b66b;border-radius:12px;background:#17251d;color:#f5eddd;text-align:center;font-weight:600;";
      banner.textContent = "🔔 یادآوری بی‌صدا: وقت نماز " + prayer + " رسید.";
      if (!banner.parentNode) document.body.prepend(banner);
      return true;
    }

    status("نوع اعلان شناخته نشد؛ تنظیمات نماز را بررسی کن.");
    return false;
  }


  function localDateKey(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  // Use today's entry from the saved year schedule when the stored
  // "today" record is stale, so automatic Adhan keeps working on
  // later days without repeating setup.
  function effectiveRecord() {
    const record = read(TIMES_KEY);
    const todayKey = localDateKey(new Date());
    if (record.timings && record.date === todayKey) return record;
    const scheduled = record.prayerSchedule && record.prayerSchedule[todayKey];
    if (scheduled) {
      const next = { ...record, date: todayKey, timings: { ...(record.timings || {}), ...scheduled } };
      try { localStorage.setItem(TIMES_KEY, JSON.stringify(next)); } catch (_) {}
      return next;
    }
    return record;
  }

  function nextPrayerInfo(now = new Date()) {
    const record = effectiveRecord();
    const todayKey = localDateKey(now);
    if (record.timings && record.date === todayKey) {
      for (const prayer of PRAYERS) {
        const at = prayerDateTime(todayKey, record.timings[prayer]);
        if (at && at.getTime() > now.getTime()) return { prayer, at, time: record.timings[prayer] };
      }
    }
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowKey = localDateKey(tomorrow);
    const scheduled = record.prayerSchedule && record.prayerSchedule[tomorrowKey];
    if (scheduled && scheduled.Fajr) {
      return { prayer: "Fajr", at: prayerDateTime(tomorrowKey, scheduled.Fajr), time: scheduled.Fajr, tomorrow: true };
    }
    return null;
  }

  function updateNextPrayer() {
    const node = document.getElementById("adhanNextPrayer");
    if (!node) return;
    const info = nextPrayerInfo();
    if (!info || !info.at) {
      const record = effectiveRecord();
      node.textContent = record.timings && record.date === localDateKey(new Date())
        ? "اوقات امروز تمام شد؛ برای اذان صبح فردا دکمهٔ «تنظیم خودکار پنج وقت نماز» را لمس کنید تا تقویم روزهای آینده ذخیره شود."
        : "اوقات نماز هنوز دریافت نشده است؛ دکمهٔ «تنظیم خودکار پنج وقت نماز» یا «دریافت اوقات نماز» را لمس کنید.";
      updateDiagnostic();
      return;
    }
    const minutes = Math.max(0, Math.round((info.at.getTime() - Date.now()) / 60000));
    const remaining = minutes >= 60
      ? Math.floor(minutes / 60) + " ساعت و " + (minutes % 60) + " دقیقه"
      : minutes + " دقیقه";
    node.textContent = "نماز بعدی: " + (PRAYER_NAMES[info.prayer] || info.prayer) +
      (info.tomorrow ? " فردا" : "") + " ساعت " + String(info.time).slice(0, 5) +
      " (حدود " + remaining + " دیگر)";
    // Fill today's displayed times from the schedule after a day rollover.
    const record = effectiveRecord();
    if (record.timings && record.date === localDateKey(new Date())) {
      let shown = false;
      ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach((name) => {
        const field = document.getElementById("pt-" + name);
        if (field && record.timings[name]) { field.textContent = String(record.timings[name]).slice(0, 5); shown = true; }
      });
      const box = document.getElementById("prayerTimes");
      if (box && shown) box.hidden = false;
    }
    updateDiagnostic();
  }

  function currentMasterSettings() {
    const global = read(GLOBAL_KEY);
    const settings = read(SETTINGS_KEY);
    const first = settings.Fajr || settings.Dhuhr || {};
    let sound = typeof global.sound === "string" ? global.sound : (typeof first.sound === "string" ? first.sound : "madinah");
    if (!VOICE_NAMES[sound]) sound = "madinah";
    return {
      enabled: typeof global.enabled === "boolean" ? global.enabled : (typeof first.enabled === "boolean" ? first.enabled : true),
      type: typeof global.type === "string" ? global.type : (typeof first.type === "string" ? first.type : "full"),
      sound
    };
  }

  function saveMasterSettings(next) {
    const settings = read(SETTINGS_KEY);
    PRAYERS.forEach((prayer) => {
      settings[prayer] = { enabled: next.enabled, type: next.type, sound: next.sound };
      const enabled = document.getElementById("adhan-enabled-" + prayer);
      const type = document.getElementById("adhan-type-" + prayer);
      const sound = document.getElementById("adhan-sound-" + prayer);
      if (enabled) enabled.checked = next.enabled;
      if (type) type.value = next.type;
      if (sound) sound.value = next.sound;
    });
    try {
      localStorage.setItem(GLOBAL_KEY, JSON.stringify(next));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) { console.warn("Adhan settings save failed", error); }
    const globalEnabled = document.getElementById("adhan-global-enabled");
    const globalType = document.getElementById("adhan-global-type");
    const globalSound = document.getElementById("adhan-global-sound");
    if (globalEnabled) globalEnabled.checked = next.enabled;
    if (globalType) globalType.value = next.type;
    if (globalSound) globalSound.value = next.sound;
    if (typeof window.tadabburSyncOneSignalPrayer === "function") {
      window.tadabburSyncOneSignalPrayer().catch(() => {});
    }
  }

  let resumingQuran = false;
  function stopAdhanNow() {
    const wasPlaying = !audio.paused && !audio.ended;
    adhanPlayingPrayer = null;
    stopCurrentAudio();
    pausedQuranPlayers = [];
    status(wasPlaying ? "اذان متوقف شد." : "اذانی در حال پخش نیست.");
    return wasPlaying;
  }

  function initMasterControls() {
    const enabledBox = document.getElementById("adhanMasterEnabled");
    const soundSelect = document.getElementById("adhanMasterSound");
    const playButton = document.getElementById("adhanPlayNow");
    const stopButton = document.getElementById("adhanStopNow");
    if (!enabledBox || !soundSelect || !playButton || !stopButton) return;
    const initial = currentMasterSettings();
    enabledBox.checked = initial.enabled;
    soundSelect.value = initial.sound;

    enabledBox.addEventListener("change", () => {
      const next = { ...currentMasterSettings(), enabled: enabledBox.checked, sound: soundSelect.value };
      if (next.enabled) next.type = "full";
      saveMasterSettings(next);
      status(next.enabled
        ? "اذان خودکار فعال شد؛ هنگام بازبودن برنامه در وقت نماز پخش می‌شود."
        : "اذان خودکار خاموش شد.");
      updateNextPrayer();
    });
    soundSelect.addEventListener("change", () => {
      const next = { ...currentMasterSettings(), enabled: enabledBox.checked, sound: soundSelect.value };
      saveMasterSettings(next);
      if (!audio.paused && !audio.ended) {
        adhanPlayingPrayer = null;
        stopCurrentAudio();
        pausedQuranPlayers = [];
        status("صدای مؤذن عوض شد و اذان قبلی ایستاد؛ برای شنیدن صدای تازه «پخش اذان» را لمس کنید.");
      } else {
        status("صدای مؤذن: " + (VOICE_NAMES[next.sound] || next.sound) + " انتخاب و ذخیره شد.");
      }
    });
    playButton.addEventListener("click", () => {
      // Start inside this tap so iOS allows the sound.
      unlocked = true;
      const next = { ...currentMasterSettings(), enabled: enabledBox.checked, sound: soundSelect.value };
      saveMasterSettings(next);
      const info = nextPrayerInfo();
      const prayer = info && info.prayer === "Fajr" ? "Fajr" : "Dhuhr";
      status("در حال پخش اذان " + (VOICE_NAMES[next.sound] || next.sound) + "…");
      playAdhan(prayer, { sound: next.sound }, false, "manual");
    });
    stopButton.addEventListener("click", stopAdhanNow);
    window.addEventListener("tadabbur:prayer-times-updated", updateNextPrayer);
    updateNextPrayer();
  }

  const prayerAlertsInFlight = Object.create(null);

  const lastAdhanAttemptAt = Object.create(null);
  function checkPrayerTimes(force) {
    updateNextPrayer();
    refreshTruthfulStatus();
    if (adhanActuallyPlaying()) return;
    // The master switch in the main card must really stop automatic
    // adhan, even if per-prayer rows still say enabled.
    if (!currentMasterSettings().enabled) return;
    const record = effectiveRecord();
    const today = new Date();
    const todayKey = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
    if (!record.timings || record.date !== todayKey) return;

    const savedSettings = read(SETTINGS_KEY);
    const master = currentMasterSettings();
    const settings = {};
    PRAYERS.forEach((prayer) => { settings[prayer] = { ...master, ...(savedSettings[prayer] || {}) }; });
    const fired = read(FIRED_KEY);
    const now = Date.now();

    for (const prayer of PRAYERS) {
      const item = settings[prayer] || {};
      if (item.enabled === false) continue;
      const at = prayerDateTime(todayKey, record.timings[prayer]);
      if (!at) continue;

      const key = todayKey + ":" + prayer;
      const delta = now - at.getTime();
      // Keep a pending foreground alert for 20 minutes. If iOS blocks audio
      // until the user's first interaction, the alert can still play when the
      // audio element is unlocked rather than being silently lost after 5 min.
      if (delta < 0 || delta > 20 * 60 * 1000 || fired[key] === true || prayerAlertsInFlight[key]) continue;
      // While the iPad is locked, playback attempts can fail or stall;
      // retrying every 15 seconds restarted the opening Takbir again
      // and again. Attempt at most once a minute, except right after
      // the user unlocks/opens the app (force).
      if (!force && lastAdhanAttemptAt[key] && now - lastAdhanAttemptAt[key] < 60000) continue;
      lastAdhanAttemptAt[key] = now;

      prayerAlertsInFlight[key] = true;

      // Fajr can be checked by more than one open app tab at the same time.
      // Serialize its delivery across same-origin tabs so only one tab plays it.
      const deliverAlert = async () => {
        const latestFired = read(FIRED_KEY);
        if (latestFired[key] === true) return true;

        const played = await playAlert(prayer, settings, false);
        // Never mark a sound as delivered until the browser confirms playback.
        // If iOS audio is still locked, leave it eligible for a later retry.
        if (played) {
          latestFired[key] = true;
          localStorage.setItem(FIRED_KEY, JSON.stringify(latestFired));
        }
        return played;
      };

      const delivery = prayer === "Fajr" && navigator.locks && navigator.locks.request
        ? navigator.locks.request("tadabbur-adhan-" + key, deliverAlert)
        : deliverAlert();

      Promise.resolve(delivery)
        .then((played) => {
          // If audio was unlocked while this attempt was in flight, retry
          // promptly instead of waiting for the next 15-second check.
          if (!played && unlocked) setTimeout(() => checkPrayerTimes(true), 1000);
        })
        .catch((error) => {
          console.warn("Prayer alert failed:", error);
        })
        .finally(() => {
          delete prayerAlertsInFlight[key];
        });
    }
  }

  function init() {
    if (!document.getElementById("adhanSettings")) return;
    addUnlockButton();
    initMasterControls();
    if (window.TadabburAudio) {
      window.TadabburAudio.registerDetached(() => {
        if (!audio.paused && !audio.ended) {
          adhanPlayingPrayer = null;
          stopCurrentAudio();
          pausedQuranPlayers = [];
          status("اذان متوقف شد تا صدای دیگر پخش شود.");
        }
      });
    }
    document.addEventListener("play", (event) => {
      const target = event.target;
      if (resumingQuran) return;
      if (target && target.tagName === "AUDIO" && target !== audio && !audio.paused) {
        adhanPlayingPrayer = null;
        stopCurrentAudio();
        pausedQuranPlayers = [];
        status("اذان متوقف شد تا صدای دیگر پخش شود.");
      }
    }, true);
    // Any ordinary first tap in the app primes audio; no separate repeated
    // setup button is required while this page session remains alive.
    document.addEventListener("pointerdown", primeAudioFromGesture, { capture: true });
    audio.addEventListener("pause", () => {
      // iOS pauses media on lock; the status must not keep claiming
      // playback that is not happening.
      setTimeout(refreshTruthfulStatus, 300);
    });
    PRAYERS.forEach((prayer) => {
      ["enabled", "type", "sound"].forEach((kind) => {
        const control = document.getElementById("adhan-" + kind + "-" + prayer);
        if (!control) return;
        control.addEventListener("change", () => {
          if (adhanActuallyPlaying() && adhanPlayingPrayer === prayer) {
            adhanPlayingPrayer = null;
            stopCurrentAudio();
            pausedQuranPlayers = [];
            status("تنظیم نماز " + (PRAYER_NAMES[prayer] || prayer) +
              " عوض شد و اذان قبلی ایستاد؛ تنظیم تازه ذخیره شد.");
          }
          updateDiagnostic();
        });
      });
    });
    syncAdhanControls();
    refreshTruthfulStatus();
    checkPrayerTimes();
    window.setInterval(checkPrayerTimes, 15000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkPrayerTimes(true);
    });
  }

  window.tadabburAdhan = {
    play: () => document.getElementById("adhanPlayNow")?.click(),
    stop: stopAdhanNow,
    stopForSettingsChange: () => {
      if (!adhanActuallyPlaying()) return false;
      adhanPlayingPrayer = null;
      stopCurrentAudio();
      pausedQuranPlayers = [];
      status("تنظیم اذان عوض شد و اذان قبلی ایستاد؛ تنظیم تازه ذخیره شد.");
      return true;
    },
    nextPrayerInfo, updateNextPrayer
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
