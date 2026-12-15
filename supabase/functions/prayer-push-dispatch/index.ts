import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8" }
});

function localParts(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return {
    date: values.year + "-" + values.month + "-" + values.day,
    minute: values.hour + ":" + values.minute
  };
}

function equalSecret(a: string, b: string) {
  const aa = new TextEncoder().encode(a), bb = new TextEncoder().encode(b);
  if (aa.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < aa.length; i++) diff |= aa[i] ^ bb[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const supplied = req.headers.get("x-cron-secret") || "";
  if (!supplied) return json({ error: "Unauthorized" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const oneSignalKey = Deno.env.get("ONESIGNAL_REST_API_KEY");
  const oneSignalAppId = Deno.env.get("ONESIGNAL_APP_ID");
  if (!supabaseUrl || !serviceKey || !oneSignalKey || !oneSignalAppId) {
    return json({ error: "Server configuration missing" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: cronConfig, error: cronConfigError } = await supabase
    .from("prayer_push_cron_config")
    .select("secret_sha256")
    .eq("id", 1)
    .maybeSingle();

  if (cronConfigError || !cronConfig?.secret_sha256) {
    console.error("Prayer push cron authorization is not configured", cronConfigError);
    return json({ error: "Server authorization is not configured" }, 503);
  }

  const suppliedHash = Array.from(new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(supplied))
  )).map(value => value.toString(16).padStart(2, "0")).join("");
  if (!equalSecret(cronConfig.secret_sha256, suppliedHash)) {
    return json({ error: "Unauthorized" }, 401);
  }

  const now = new Date();
  const { data: devices, error } = await supabase
    .from("prayer_push_devices")
    .select("device_id, timezone, local_date, prayer_times, prayer_schedule, prayer_settings, onesignal_external_id");

  if (error) {
    console.error("Could not load prayer devices", error);
    return json({ error: "Could not load devices" }, 500);
  }

  let considered = 0, sent = 0, skipped = 0, failed = 0, retried = 0;

  for (const device of devices || []) {
    let local;
    try { local = localParts(device.timezone, now); }
    catch { skipped++; continue; }
    const todaysSchedule = device.prayer_schedule?.[local.date] || (String(device.local_date) === local.date ? device.prayer_times : null);
    if (!todaysSchedule) { skipped++; continue; }

    for (const prayer of prayers) {
      const setting = device.prayer_settings?.[prayer] || {};
      if (setting.enabled === false || setting.type === "none") continue;

      const prayerTime = String(todaysSchedule?.[prayer] || "").slice(0, 5);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(prayerTime)) continue;

      const [ph, pm] = prayerTime.split(":").map(Number);
      const [nh, nm] = local.minute.split(":").map(Number);
      const delta = (nh * 60 + nm) - (ph * 60 + pm);
      if (delta < 0 || delta > 10) continue;
      considered++;

      const deliveryKey = {
        device_id: device.device_id,
        local_date: local.date,
        prayer_name: prayer
      };

      const { data: claim, error: claimError } = await supabase
        .from("prayer_push_deliveries")
        .upsert({ ...deliveryKey, status: "pending" }, {
          onConflict: "device_id,local_date,prayer_name",
          ignoreDuplicates: true
        })
        .select("device_id")
        .maybeSingle();

      if (claimError) {
        failed++;
        console.error("Delivery claim failed", claimError);
        continue;
      }

      if (!claim) {
        const { data: existing, error: existingError } = await supabase
          .from("prayer_push_deliveries")
          .select("status, created_at")
          .match(deliveryKey)
          .maybeSingle();

        if (existingError) {
          failed++;
          console.error("Delivery status lookup failed", existingError);
          continue;
        }
        if (!existing || existing.status === "sent") continue;

        const ageMs = now.getTime() - new Date(existing.created_at).getTime();
        if (existing.status === "pending" && ageMs < 120000) continue;

        const { error: retryError } = await supabase
          .from("prayer_push_deliveries")
          .update({ status: "pending" })
          .match(deliveryKey);
        if (retryError) {
          failed++;
          console.error("Delivery retry claim failed", retryError);
          continue;
        }
        retried++;
      }

      const type = ["full", "beep", "vibration", "silent"].includes(setting.type)
        ? setting.type
        : "silent";
      const heading = { fa: "وقت نماز " + prayer, en: prayer + " prayer time" };
      const contents = {
        fa: type === "silent"
          ? "یادآوری بی‌صدای نماز " + prayer + "."
          : "وقت نماز " + prayer + " فرا رسیده است.",
        en: type === "silent"
          ? "Quiet reminder: it is time for " + prayer + " prayer."
          : "It is time for " + prayer + " prayer."
      };
      const idempotencyKey = [device.device_id, local.date, prayer].join("-");

      try {
        const response = await fetch("https://api.onesignal.com/notifications", {
          method: "POST",
          headers: {
            "Authorization": "Key " + oneSignalKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            app_id: oneSignalAppId,
            include_aliases: { external_id: [device.onesignal_external_id] },
            target_channel: "push",
            headings: heading,
            contents,
            data: {
              kind: "prayer_reminder",
              prayer,
              alert_type: type,
              adhan_sound: String(setting.sound || "mishary")
            },
            web_url: "https://qasimamiri38-art.github.io/tadabbur-quran/",
            idempotency_key: idempotencyKey
          })
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.id) {
          failed++;
          await supabase.from("prayer_push_deliveries")
            .update({ status: "failed" })
            .match(deliveryKey);
          console.error("OneSignal send failed", response.status, result.errors || result);
          continue;
        }

        sent++;
        await supabase.from("prayer_push_deliveries")
          .update({
            status: "sent",
            onesignal_notification_id: result.id,
            sent_at: new Date().toISOString()
          })
          .match(deliveryKey);
      } catch (sendError) {
        failed++;
        console.error("OneSignal request failed", sendError);
        await supabase.from("prayer_push_deliveries")
          .update({ status: "failed" })
          .match(deliveryKey);
      }
    }
  }

  return json({
    ok: true,
    devices: devices?.length || 0,
    considered,
    sent,
    skipped,
    failed,
    retried
  });
});