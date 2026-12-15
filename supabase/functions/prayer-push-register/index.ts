import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://qasimamiri38-art.github.io",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });
const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (req.headers.get("origin") !== "https://qasimamiri38-art.github.io") {
    return json({ error: "Origin not allowed" }, 403);
  }

  try {
    const body = await req.json() as Record<string, any>;
    const deviceId = String(body.device_id ?? "");
    const token = String(body.device_token ?? "");
    const timezone = String(body.timezone ?? "");
    const localDate = String(body.local_date ?? "");
    const times = body.prayer_times;
    const settings = body.prayer_settings;
    const rawSchedule = body.prayer_schedule;

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(deviceId)) {
      return json({ error: "Invalid device_id" }, 400);
    }
    if (!/^[0-9a-f]{64}$/i.test(token)) return json({ error: "Invalid device token" }, 400);
    try { new Intl.DateTimeFormat("en", { timeZone: timezone }); }
    catch { return json({ error: "Invalid timezone" }, 400); }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate) || !times || !settings ||
        typeof times !== "object" || typeof settings !== "object") {
      return json({ error: "Invalid prayer data" }, 400);
    }
    if (rawSchedule !== undefined &&
        (!rawSchedule || typeof rawSchedule !== "object" || Array.isArray(rawSchedule) ||
         Object.keys(rawSchedule).length > 400)) {
      return json({ error: "Invalid prayer schedule" }, 400);
    }

    const safeTimes: Record<string, string> = {};
    const safeSettings: Record<string, { enabled: boolean; type: string; sound: string }> = {};
    const safeSchedule: Record<string, Record<string, string>> = {};

    for (const prayer of prayers) {
      const value = String(times[prayer] ?? "").slice(0, 5);
      if (!timePattern.test(value)) return json({ error: "Invalid time for " + prayer }, 400);
      safeTimes[prayer] = value;

      const raw = settings[prayer];
      const item = raw && typeof raw === "object" ? raw : {};
      const type = ["full", "beep", "vibration", "silent", "none"].includes(item.type)
        ? item.type : "silent";
      const sound = typeof item.sound === "string" && /^[a-z0-9_-]{1,40}$/i.test(item.sound)
        ? item.sound : "mishary";
      safeSettings[prayer] = { enabled: item.enabled !== false, type, sound };
    }

    if (rawSchedule && typeof rawSchedule === "object") {
      for (const [date, day] of Object.entries(rawSchedule)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !day ||
            typeof day !== "object" || Array.isArray(day)) {
          return json({ error: "Invalid schedule date" }, 400);
        }
        const safeDay: Record<string, string> = {};
        for (const prayer of prayers) {
          const value = String((day as Record<string, unknown>)[prayer] ?? "").slice(0, 5);
          if (!timePattern.test(value)) {
            return json({ error: "Invalid scheduled time for " + prayer }, 400);
          }
          safeDay[prayer] = value;
        }
        safeSchedule[date] = safeDay;
      }
    } else {
      safeSchedule[localDate] = safeTimes;
    }
    if (!safeSchedule[localDate]) safeSchedule[localDate] = safeTimes;

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return json({ error: "Server configuration missing" }, 500);

    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const tokenHash = await sha256(token);
    const { data: existing, error: readError } = await supabase
      .from("prayer_push_devices").select("device_token_hash")
      .eq("device_id", deviceId).maybeSingle();
    if (readError) throw readError;
    if (existing && existing.device_token_hash !== tokenHash) {
      return json({ error: "Device authentication failed" }, 403);
    }

    const now = new Date().toISOString();
    const { error: writeError } = await supabase.from("prayer_push_devices").upsert({
      device_id: deviceId,
      device_token_hash: tokenHash,
      timezone,
      local_date: localDate,
      prayer_times: safeSchedule[localDate] || safeTimes,
      prayer_schedule: safeSchedule,
      prayer_settings: safeSettings,
      onesignal_external_id: deviceId,
      updated_at: now,
      last_synced_at: now
    }, { onConflict: "device_id" });
    if (writeError) throw writeError;

    return json({ ok: true, device_id: deviceId, schedule_days: Object.keys(safeSchedule).length });
  } catch (error) {
    console.error("prayer-push-register:", error);
    return json({ error: "Registration failed" }, 500);
  }
});