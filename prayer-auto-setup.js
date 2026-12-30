
/*
 * Tadabbur Al-Quran — automatic prayer setup + OneSignal sync
 * - Reuses the app's existing location/prayer-time and Qibla flow.
 * - Calculates a rolling 13-month prayer calendar after one-time location permission.
 * - Saves date-keyed prayer times and timezone locally and syncs them to the secure server.
 * - Coordinates are used only in the browser for calculation and are never sent to Supabase.
 * - New users get quiet reminders by default; explicit saved choices are preserved.
 * - Background delivery depends on device push permission and OneSignal delivery.
 */
(() => {
  "use strict";

  const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const DISPLAY_TIMES = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const CACHE_KEY = "tadabburPrayerAutoSetup";
  const SETTINGS_KEY = "tadabburAdhanSettings";
  const DEVICE_KEY = "tadabburOneSignalDeviceId";
  const byId = (id) => document.getElementById(id);

  // Fetch JSON with a timeout and one retry; raw browser errors (Safari
  // "Load failed") must never reach the user.
  async function fetchJsonRetry(url, timeoutMs = 15000) {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
      try {
        const response = await fetch(url, { cache: "no-store", signal: controller ? controller.signal : undefined });
        if (!response.ok) throw new Error("سرویس اوقات نماز پاسخ نداد؛ اینترنت را بررسی کنید.");
        return await response.json();
      } catch (error) {
        lastError = error;
        if (attempt === 0) await new Promise((r) => setTimeout(r, 1200));
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    throw lastError;
  }

  function dariPrayerError(error) {
    const message = error && error.message ? String(error.message) : "";
    // Keep our own Dari messages; translate raw browser/network errors.
    if (/[\u0600-\u06FF]/.test(message)) return message;
    return "دریافت تازهٔ اوقات نماز انجام نشد؛ اینترنت را بررسی کنید و دوباره «تنظیم خودکار پنج وقت نماز» را بزنید.";
  }

  function safeRead(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch {
      return {};
    }
  }

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "device-" + Date.now() + "-" + Math.random().toString(36).slice(2);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  const DEVICE_TOKEN_KEY = "tadabburPrayerDeviceToken";
  const SUPABASE_FUNCTION_URL = "https://qwneuagotrskouuwikak.supabase.co/functions/v1/prayer-push-register";

  function getDeviceToken() {
    let token = localStorage.getItem(DEVICE_TOKEN_KEY);
    if (!token) {
      if (!window.crypto || !window.crypto.getRandomValues) {
        throw new Error("این مرورگر برای ثبت امن دستگاه پشتیبانی لازم را ندارد.");
      }
      const bytes = new Uint8Array(32);
      window.crypto.getRandomValues(bytes);
      token = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(DEVICE_TOKEN_KEY, token);
    }
    return token;
  }

  async function registerPrayerDevice() {
    const saved = getPrayerRecord();
    if (!saved || !saved.date || !saved.timeZone || !saved.timings) {
      return { registered: false, reason: "no-prayer-times" };
    }

    const response = await fetch(SUPABASE_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        device_id: getDeviceId(),
        device_token: getDeviceToken(),
        timezone: saved.timeZone,
        local_date: saved.date,
        prayer_times: Object.fromEntries(
          PRAYERS.map((name) => [name, String(saved.timings[name] || "").slice(0, 5)])
        ),
        prayer_schedule: saved.prayerSchedule || {},
        prayer_settings: safeRead(SETTINGS_KEY)
      })
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) {
      throw new Error(result.error || "ثبت امن دستگاه در سرور انجام نشد.");
    }
    return { registered: true };
  }

  window.tadabburGetPrayerDeviceId = getDeviceId;
  window.tadabburRegisterPrayerDevice = registerPrayerDevice;

  function getTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  }

  function dateInZone(timeZone) {
    const parts = new Intl.DateTimeFormat("en", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function getPrayerRecord() {
    const saved = safeRead(CACHE_KEY);
    if (!saved.timings || !saved.timeZone) return null;
    return saved;
  }

  // Queue behind the existing OneSignal initialization in index.html.

  // Wait for the existing OneSignal initialization in index.html.
  function getPrayerOneSignal() {
    return new Promise((resolve, reject) => {
      let completed = false;

      const timer = setTimeout(() => {
        if (!completed) {
          completed = true;
          reject(new Error("OneSignal بارگذاری نشد؛ اتصال اینترنت را بررسی کن."));
        }
      }, 15000);

      window.OneSignalDeferred = window.OneSignalDeferred || [];

      window.OneSignalDeferred.push((OneSignal) => {
        if (completed) return;
        completed = true;
        clearTimeout(timer);
        resolve(OneSignal);
      });
    });
  }

  async function syncOneSignalTags() {
    const saved = getPrayerRecord();
    if (!saved) return { synced: false, reason: "no-times" };

    const OneSignalInstance = await getPrayerOneSignal();

    if (
      !OneSignalInstance ||
      !OneSignalInstance.User ||
      typeof OneSignalInstance.User.addTags !== "function"
    ) {
      throw new Error("OneSignal هنوز آماده نیست.");
    }

    const settings = safeRead(SETTINGS_KEY);

    const tags = {
      prayer_timezone: String(saved.timeZone),
      prayer_date: String(saved.date || ""),
      prayer_updated_at: String(Math.floor(Date.now() / 1000)),
      prayer_reminder_mode: "quiet"
    };

    DISPLAY_TIMES.forEach((prayer) => {
      const value = saved.timings[prayer];
      if (value) {
        tags["prayer_time_" + prayer.toLowerCase()] =
          String(value).slice(0, 5);
      }
    });

    PRAYERS.forEach((prayer) => {
      const item = settings[prayer] || {};
      const suffix = prayer.toLowerCase();

      tags["prayer_enabled_" + suffix] =
        item.enabled === false ? "0" : "1";

      tags["prayer_type_" + suffix] =
        typeof item.type === "string" ? item.type : "full";

      tags["prayer_sound_" + suffix] =
        typeof item.sound === "string" && item.sound !== "mishary" ? item.sound : "madinah";
    });

    await OneSignalInstance.login(getDeviceId());
    await OneSignalInstance.User.addTags(tags);
    const registration = await registerPrayerDevice();

    return { synced: true, deviceRegistered: registration.registered };
  }
  // Expose a safe hook so the existing controls can re-sync after a user changes settings.
  window.tadabburSyncOneSignalPrayer = syncOneSignalTags;

  function showSavedTimes() {
    const saved = getPrayerRecord();
    if (!saved || !saved.date) return false;
    if (saved.timeZone !== getTimeZone()) return false;
    const today = dateInZone(saved.timeZone);
    if (saved.date !== today) {
      // Roll over from the saved 13-month schedule instead of showing nothing.
      const day = saved.prayerSchedule && saved.prayerSchedule[today];
      if (!day) return false;
      saved.date = today;
      saved.timings = { ...saved.timings, ...day };
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(saved));
        window.dispatchEvent(new CustomEvent("tadabbur:prayer-times-updated"));
      } catch (_) {}
    }

    DISPLAY_TIMES.forEach((name) => {
      const field = byId("pt-" + name);
      if (field && saved.timings[name]) field.textContent = saved.timings[name];
    });

    const box = byId("prayerTimes");
    const status = byId("prayerStatus");
    if (box) box.hidden = false;
    if (status) {
      status.textContent = "اوقات نماز امروز از حافظهٔ دستگاه نمایش داده شد؛ برای تازه‌سازی، دکمهٔ تنظیم خودکار را بزنید.";
    }
    return true;
  }

  function applyQuietDefaults() {
    const settings = safeRead(SETTINGS_KEY);

    PRAYERS.forEach((prayer) => {
      const enabled = byId("adhan-enabled-" + prayer);
      const type = byId("adhan-type-" + prayer);
      const sound = byId("adhan-sound-" + prayer);
      if (!enabled || !type || !sound) return;

      const saved = settings[prayer] && typeof settings[prayer] === "object"
        ? settings[prayer]
        : {};

      // Preserve explicit choices; only brand-new users default to quiet mode.
      enabled.checked = typeof saved.enabled === "boolean" ? saved.enabled : true;
      type.value = typeof saved.type === "string" ? saved.type : "silent";
      sound.value = typeof saved.sound === "string" && saved.sound !== "mishary" ? saved.sound : (sound.value || "madinah");

      settings[prayer] = {
        enabled: enabled.checked,
        type: type.value,
        sound: sound.value
      };
    });

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function waitForFreshTimes(timeoutMs = 30000) {
    const box = byId("prayerTimes");
    const status = byId("prayerStatus");

    return new Promise((resolve, reject) => {
      if (!box || !status) {
        reject(new Error("بخش اوقات نماز پیدا نشد."));
        return;
      }

      const startedAt = Date.now();
      let observer;
      let timer;
      let settled = false;

      const finish = (error) => {
        if (settled) return;
        settled = true;
        if (observer) observer.disconnect();
        if (timer) clearInterval(timer);
        if (error) reject(error);
        else resolve();
      };

      const check = () => {
        const allTimesReady = !box.hidden && DISPLAY_TIMES.every((name) => {
          const field = byId("pt-" + name);
          return field && field.textContent.trim() && field.textContent.trim() !== "—";
        });
        const message = status.textContent || "";
        const completed = message.includes("اوقات نماز بر اساس موقعیت شما محاسبه شد");

        if (allTimesReady && completed) {
          finish();
          return;
        }

        if (message.includes("اجازهٔ دسترسی به موقعیت") || message.includes("پشتیبانی نمی‌شود")) {
          finish(new Error(message));
          return;
        }

        if (message.includes("محاسبه انجام نشد") && !allTimesReady) {
          finish(new Error(message));
          return;
        }

        if (Date.now() - startedAt > timeoutMs) {
          finish(new Error("دریافت اوقات نماز بیش از حد طول کشید. اتصال اینترنت را بررسی کن."));
        }
      };

      observer = new MutationObserver(check);
      observer.observe(box, { attributes: true, childList: true, subtree: true, characterData: true });
      observer.observe(status, { childList: true, subtree: true, characterData: true });
      timer = setInterval(check, 250);
      check();
    });
  }

  function saveTodayTimes() {
    const timings = {};
    DISPLAY_TIMES.forEach((name) => {
      const field = byId("pt-" + name);
      timings[name] = field ? field.textContent.trim() : "";
    });

    const timeZone = getTimeZone();
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      date: dateInZone(timeZone),
      timeZone,
      timings,
      savedAt: new Date().toISOString(),
      reminderMode: "silent"
    }));
  }

  function addAdvancedSettingsToggle() {
    const options = byId("adhanPrayerOptions");
    if (!options || byId("adhanAdvancedToggle")) return;

    options.hidden = true;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "adhanAdvancedToggle";
    toggle.className = "secondary";
    toggle.textContent = "⚙️ تنظیمات پیشرفتهٔ پنج نماز";
    toggle.setAttribute("aria-expanded", "false");
    toggle.style.margin = "8px 0";

    toggle.addEventListener("click", () => {
      options.hidden = !options.hidden;
      toggle.setAttribute("aria-expanded", String(!options.hidden));
      toggle.textContent = options.hidden ? "⚙️ تنظیمات پیشرفتهٔ پنج نماز" : "بستن تنظیمات پیشرفته";
    });

    options.insertAdjacentElement("beforebegin", toggle);
  }

  async function getYearPrayerSchedule(latitude, longitude, timeZone) {
    const now = new Date();
    const startYear = now.getFullYear();
    const startMonth = now.getMonth() + 1;
    const schedule = {};
    const monthUrls = [];

    // A rolling 13-month schedule avoids daily setup and stores no coordinates.
    for (let offset = 0; offset < 13; offset++) {
      const monthDate = new Date(startYear, startMonth - 1 + offset, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth() + 1;
      const url = new URL("https://api.aladhan.com/v1/calendar/" + year + "/" + month);
      url.searchParams.set("latitude", String(latitude));
      url.searchParams.set("longitude", String(longitude));
      url.searchParams.set("method", "2");
      url.searchParams.set("school", "1");
      monthUrls.push(url.toString());
    }

    // Fetch lazily, 3 months at a time, each with one retry — starting all
    // 13 requests at once can fail on iPad Safari ("Load failed").
    for (let i = 0; i < monthUrls.length; i += 3) {
      const months = await Promise.all(monthUrls.slice(i, i + 3).map(async (monthUrl) => {
        const payload = await fetchJsonRetry(monthUrl, 20000);
        if (payload.code !== 200 || !Array.isArray(payload.data)) {
          throw new Error("اطلاعات تقویم نماز معتبر نیست.");
        }
        return payload.data;
      }));
      for (const days of months) {
        for (const day of days) {
          const rawDate = String(day?.date?.gregorian?.date || "");
          const match = rawDate.match(/^(\d{2})-(\d{2})-(\d{4})$/);
          if (!match || !day.timings) continue;
          const isoDate = match[3] + "-" + match[2] + "-" + match[1];
          if (isoDate < dateInZone(timeZone)) continue;
          const safeDay = {};
          for (const prayer of PRAYERS) {
            const raw = String(day.timings[prayer] || "");
            const time = raw.match(/\d{1,2}:\d{2}/)?.[0] || "";
            const normalized = time.padStart(5, "0");
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(normalized)) {
              throw new Error("وقت نماز " + prayer + " در تاریخ " + isoDate + " معتبر نیست.");
            }
            safeDay[prayer] = normalized;
          }
          schedule[isoDate] = safeDay;
        }
      }
    }

    if (Object.keys(schedule).length < 300) {
      throw new Error("تقویم کامل سال دریافت نشد؛ برای جلوگیری از اعلان‌های ناقص، ثبت انجام نشد.");
    }
    return schedule;
  }

  function getFreshPrayerTimes() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("این مرورگر از موقعیت‌یابی پشتیبانی نمی‌کند."));
        return;
      }
      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
          const url = new URL("https://api.aladhan.com/v1/timings");
          url.searchParams.set("latitude", String(lat));
          url.searchParams.set("longitude", String(lon));
          url.searchParams.set("method", "2");
          url.searchParams.set("school", "1");
          const payload = await fetchJsonRetry(url.toString());
          if (payload.code !== 200 || !payload.data || !payload.data.timings) {
            throw new Error("اطلاعات معتبر اوقات نماز دریافت نشد.");
          }
          resolve({ timings: payload.data.timings, latitude: lat, longitude: lon });
        } catch (error) {
          reject(error instanceof Error ? error : new Error("دریافت اوقات نماز انجام نشد."));
        }
      }, (error) => {
        const message = error.code === 1
          ? "اجازهٔ موقعیت مکانی داده نشده است. در تنظیمات Safari یا iPhone اجازه بده."
          : error.code === 3
            ? "دریافت موقعیت بیش از حد طول کشید؛ GPS و اینترنت را بررسی کن."
            : "موقعیت مکانی دریافت نشد؛ GPS و اجازهٔ مکان را بررسی کن.";
        reject(new Error(message));
      }, { enableHighAccuracy: false, timeout: 25000, maximumAge: 600000 });
    });
  }

  function displayFreshTimings(timings) {
    DISPLAY_TIMES.forEach((name) => {
      const field = byId("pt-" + name);
      if (!field) return;
      const raw = String(timings[name] || "").trim();
      const normalized = raw.match(/\d{1,2}:\d{2}/);
      field.textContent = normalized ? normalized[0].padStart(5, "0") : raw;
    });
    const box = byId("prayerTimes");
    if (box) box.hidden = false;
  }

  function addAutoSetupButton() {
    const panel = document.querySelector("#prayer > .panel");
    const locationButton = byId("prayerLocate");
    const status = byId("prayerStatus");
    if (!panel || !locationButton || !status || byId("prayerAutoSetup")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.id = "prayerAutoSetup";
    button.className = "primary";
    button.textContent = "✨ تنظیم خودکار پنج وقت نماز";
    button.style.margin = "8px 0";

    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = "با یک‌بار اجازهٔ موقعیت مکانی، تقویم نماز بیش از یک سال را محاسبه و فقط اوقات و منطقهٔ زمانی را برای اعلان خودکار ذخیره می‌کند؛ مختصات ذخیره نمی‌شود.";

    const result = document.createElement("p");
    result.id = "prayerAutoSetupStatus";
    result.className = "status";
    result.setAttribute("aria-live", "polite");

    locationButton.textContent = "📍 تازه‌سازی دستی موقعیت و اوقات نماز";
    locationButton.insertAdjacentElement("beforebegin", note);
    note.insertAdjacentElement("beforebegin", button);
    note.insertAdjacentElement("afterend", result);

    button.addEventListener("click", async () => {
      button.disabled = true;
      const originalText = button.textContent;
      button.textContent = "در حال محاسبه…";
      result.textContent = "در حال دریافت موقعیت مکانی و محاسبهٔ اوقات نماز امروز…";
      try {
        const fresh = await getFreshPrayerTimes();
        result.textContent = "اوقات امروز دریافت شد؛ در حال آماده‌سازی تقویم خودکار سال آینده…";
        const prayerSchedule = await getYearPrayerSchedule(fresh.latitude, fresh.longitude, getTimeZone());
        const todayKey = dateInZone(getTimeZone());
        const todayTimes = prayerSchedule[todayKey] || {};
        displayFreshTimings({ ...fresh.timings, ...todayTimes });
        saveTodayTimes();

        // Save only the calculated times and timezone; coordinates stay in memory.
        const saved = safeRead(CACHE_KEY);
        saved.date = dateInZone(getTimeZone());
        saved.timeZone = getTimeZone();
        saved.timings = {};
        DISPLAY_TIMES.forEach((name) => {
          const field = byId("pt-" + name);
          saved.timings[name] = field ? field.textContent.trim() : "";
        });
        saved.prayerSchedule = prayerSchedule;
        saved.scheduleGeneratedAt = new Date().toISOString();
        saved.savedAt = new Date().toISOString();
        saved.calculationMethod = "AlAdhan method 2; Asr school 1";
        localStorage.setItem(CACHE_KEY, JSON.stringify(saved));

        status.textContent = "اوقات امروز و تقویم روزهای آینده با موقعیت فعلی محاسبه شد.";
        window.dispatchEvent(new CustomEvent("tadabbur:prayer-times-updated"));
        result.textContent = "الحمدلله! تقویم اوقات نماز برای روزهای آینده در همین دستگاه ذخیره شد.";

        // Qibla is optional: it must never cancel successful prayer-time setup.
        try {
          const qResponse = await fetch(
            "https://api.aladhan.com/v1/qibla/" + fresh.latitude + "/" + fresh.longitude,
            { cache: "no-store" }
          );
          if (qResponse.ok) {
            const qPayload = await qResponse.json();
            const degrees = qPayload && qPayload.data && Number(qPayload.data.direction);
            if (Number.isFinite(degrees)) {
              const qiblaDegrees = byId("qiblaDegrees");
              const qiblaStatus = byId("qiblaStatus");
              if (qiblaDegrees) qiblaDegrees.textContent = "جهت قبله: " + degrees.toFixed(1) + " درجه از شمال";
              if (qiblaStatus) qiblaStatus.textContent = "جهت قبله نیز تازه‌سازی شد.";
            }
          }
        } catch (qiblaError) {
          console.warn("Qibla refresh skipped; prayer times are already saved.", qiblaError);
        }

        try {
          const sync = await syncOneSignalTags();
          if (sync.synced) {
            result.textContent += " زمان‌ها برای سرور ثبت شد؛ تحویل اعلان به اجازهٔ دستگاه، نصب برنامه و سرور وابسته است.";
          }
        } catch (syncError) {
          console.warn("OneSignal prayer sync failed", syncError);
          result.textContent += " همگام‌سازی اعلان‌ها انجام نشد، اما اوقات نماز ذخیره شده است.";
        }
      } catch (error) {
        console.warn("Prayer auto setup failed", error);
        const cachedShown = showSavedTimes();
        result.textContent = dariPrayerError(error) +
          (cachedShown ? " اوقات امروز از حافظهٔ دستگاه نمایش داده شد و اذان‌ها با همان اوقات کار می‌کنند." : "");
      } finally {
        button.disabled = false;
        button.textContent = originalText;
      }
    });
  }

  function watchSettingsChanges() {
    PRAYERS.forEach((prayer) => {
      ["enabled", "type", "sound"].forEach((kind) => {
        const control = byId("adhan-" + kind + "-" + prayer);
        if (!control) return;
        control.addEventListener("change", async () => {
          const settings = safeRead(SETTINGS_KEY);
          settings[prayer] = settings[prayer] || {};
          settings[prayer][kind] = kind === "enabled" ? control.checked : control.value;
          try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            await syncOneSignalTags();
          } catch (error) {
            console.warn("Prayer settings sync failed", error);
          }
        });
      });
    });
  }

  function init() {
    if (!byId("prayer")) return;
    addAdvancedSettingsToggle();
    addAutoSetupButton();
    watchSettingsChanges();
    showSavedTimes();

    const pushStatus = byId("onesignalStatus");
    if (pushStatus) {
      pushStatus.textContent = "برای یادآوری اعلانی، یک‌بار «تنظیم خودکار پنج وقت نماز» را بزن و اجازهٔ اعلان را بده. تحویل اعلان به نصب برنامه، اجازهٔ دستگاه و سرور وابسته است؛ اذان با صدا فقط هنگام بازبودن برنامه پخش می‌شود."
    }
    const pushButton = byId("enableAdhanNotifications");
    if (pushButton) pushButton.textContent = "🔔 اجازهٔ اعلان و ثبت دستگاه";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
