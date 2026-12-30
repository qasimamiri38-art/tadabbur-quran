/* Shared one-time Adhan preferences for all five prayers. */
(() => {
  "use strict";

  const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const KEY = "tadabburAdhanSettings";
  const GLOBAL_KEY = "tadabburAdhanGlobalSettings";
  const $ = (id) => document.getElementById(id);

  function read(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (_) {
      return {};
    }
  }

  function writeSettings(settings) {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }

  function buildSharedControls() {
    const panel = $("adhanSettings");
    const options = $("adhanPrayerOptions");
    if (!panel || !options || $("adhanGlobalControls")) return;

    const saved = read(KEY);
    const global = read(GLOBAL_KEY);
    const first = saved.Fajr || saved.Dhuhr || {};
    const initial = {
      enabled: typeof global.enabled === "boolean" ? global.enabled :
        (typeof first.enabled === "boolean" ? first.enabled : true),
      type: typeof global.type === "string" ? global.type :
        (typeof first.type === "string" ? first.type : "full"),
      sound: typeof global.sound === "string" ? global.sound :
        (typeof first.sound === "string" ? first.sound : "madinah")
    };

    const wrap = document.createElement("div");
    wrap.id = "adhanGlobalControls";
    wrap.className = "adhan-row";
    wrap.style.cssText = "display:grid;grid-template-columns:1fr;gap:12px;margin:16px 0;padding:16px;border:1px solid rgba(216,182,107,.48);border-radius:16px;background:rgba(35,49,40,.72)";
    wrap.innerHTML = `
      <h3 style="color:var(--gold);margin:0">⚙️ تنظیم یک‌باره برای هر پنج نماز</h3>
      <p class="muted" style="margin:0">یک‌بار نوع اذان و صدای مؤذن را انتخاب کن؛ همین تنظیم برای صبح، ظهر، عصر، مغرب و عشا ذخیره می‌شود.</p>
      <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="adhan-global-enabled"> اذان برای هر پنج نماز فعال باشد</label>
      <label for="adhan-global-type">نوع اعلان مشترک</label>
      <select id="adhan-global-type">
        <option value="full">اذان کامل</option>
        <option value="beep">اعلان کوتاه</option>
        <option value="vibration">فقط لرزش</option>
        <option value="silent">اعلان بی‌صدا</option>
        <option value="none">بدون اعلان</option>
      </select>
      <label for="adhan-global-sound">صدای مؤذن مشترک</label>
      <select id="adhan-global-sound">
        <option value="madinah">مدینه</option>
        <option value="makkah">مکه</option>
        <option value="istanbul">استانبول</option>
        <option value="alaqsa">مسجدالاقصی</option>
        <option value="abdulrahman">عبدالرحمن اندونیزی</option>
      </select>
      <button type="button" id="saveAdhanGlobal" class="primary" style="width:100%">✓ ذخیرهٔ یک‌باره برای هر پنج نماز</button>
      <p id="adhanGlobalStatus" class="muted" aria-live="polite" style="margin:0"></p>
    `;
    options.insertAdjacentElement("beforebegin", wrap);

    $("adhan-global-enabled").checked = initial.enabled;
    $("adhan-global-type").value = initial.type;
    $("adhan-global-sound").value =
      initial.sound === "mishary" ? "madinah" : initial.sound;
    if (!$("adhan-global-sound").value) $("adhan-global-sound").value = "madinah";

    function saveAll(showStatus) {
      const next = {
        enabled: $("adhan-global-enabled").checked,
        type: $("adhan-global-type").value,
        sound: $("adhan-global-sound").value
      };
      const settings = read(KEY);
      PRAYERS.forEach((prayer) => {
        settings[prayer] = {
          enabled: next.enabled,
          type: next.type,
          sound: next.sound
        };
        const enabled = $("adhan-enabled-" + prayer);
        const type = $("adhan-type-" + prayer);
        const sound = $("adhan-sound-" + prayer);
        if (enabled) enabled.checked = next.enabled;
        if (type) type.value = next.type;
        if (sound) sound.value = next.sound;
      });

      const masterEnabled = $("adhanMasterEnabled");
      const masterSound = $("adhanMasterSound");
      if (masterEnabled) masterEnabled.checked = next.enabled;
      if (masterSound) masterSound.value = next.sound;
      try {
        localStorage.setItem(GLOBAL_KEY, JSON.stringify(next));
        writeSettings(settings);
        const saveStatus = $("adhanSaveStatus");
        if (saveStatus) saveStatus.textContent = "تنظیمات مشترک هر پنج نماز ذخیره شد.";
        const globalStatus = $("adhanGlobalStatus");
        if (globalStatus) globalStatus.textContent = showStatus
          ? "✓ انجام شد! هر پنج نماز با همین تنظیم فعال و ذخیره شدند."
          : "تنظیم مشترک آماده است.";
      } catch (error) {
        const globalStatus = $("adhanGlobalStatus");
        if (globalStatus) globalStatus.textContent = "ذخیره نشد؛ حافظهٔ دستگاه را بررسی کن.";
        console.warn("Could not save shared Adhan settings:", error);
        return;
      }

      if (typeof window.tadabburAdhan?.stopForSettingsChange === "function") {
        window.tadabburAdhan.stopForSettingsChange();
      }
      if (typeof window.tadabburSyncOneSignalPrayer === "function") {
        window.tadabburSyncOneSignalPrayer().then((result) => {
          if (result && result.synced && $("adhanGlobalStatus")) {
            $("adhanGlobalStatus").textContent =
              "✓ تنظیم هر پنج نماز ذخیره شد و برای اعلان‌های سرور همگام‌سازی شد.";
          }
        }).catch((error) => {
          console.warn("Shared Adhan server sync is pending:", error);
        });
      }
    }

    $("saveAdhanGlobal").addEventListener("click", () => saveAll(true));

    // Do not overwrite per-prayer choices on load; the shared settings
    // are written only when the user taps the save button. Keep the
    // main card in sync with the saved shared preference.
    const masterEnabled = $("adhanMasterEnabled");
    const masterSound = $("adhanMasterSound");
    if (masterEnabled) masterEnabled.checked = initial.enabled;
    if (masterSound) masterSound.value = initial.sound === "mishary" ? "madinah" : initial.sound;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildSharedControls, { once: true });
  } else {
    buildSharedControls();
  }
})();
