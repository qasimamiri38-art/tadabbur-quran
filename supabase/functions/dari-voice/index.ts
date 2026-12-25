// Tadabbur Quran — "dari-voice" Supabase Edge Function.
//
// Turns Dari text into warm, clear, female Afghan Dari (fa-AF) speech for
// blind listeners: the Dari translation after each ayah (all 114 surahs),
// the AI guide's answers, and the blind-guide announcements.
//
// Why Gemini TTS: no major provider offers a native fa-AF text-to-speech
// voice (Azure has none). Gemini's female voice (Aoede) accepts explicit
// accent/style direction, so we direct it to speak Afghan Dari slowly and
// warmly. The same voice then sounds identical on every phone, including
// iPhones that ship no Dari voice at all.
//
// Secrets (set in Supabase, never in this repo or in client code):
//   GEMINI_API_KEY   required — from Google AI Studio
// Optional:
//   GEMINI_TTS_MODEL default "gemini-3.1-flash-tts-preview"
//   GEMINI_TTS_VOICE default "Aoede" (warm female voice)
//
// Request:  POST { "text": "…" }   (max 1200 characters)
// Response: audio/wav, or JSON { "error": "…" } with a clear status.

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MAX_TEXT_LENGTH = 1200;

const STYLE_INSTRUCTION =
  "Read the following text aloud in warm, clear, beautiful Afghan Dari " +
  "(the Dari language of Afghanistan, fa-AF), with a gentle female voice. " +
  "Speak slowly, very softly and calmly, like a kind teacher beside the " +
  "listener, at a low even volume — never " +
  "loud, never shouting, and keep names and titles at the same soft " +
  "volume as the rest. Use natural Afghan Dari pronunciation and " +
  "intonation — not Iranian Persian. Pause naturally between sentences, " +
  "as if guiding a blind listener with kindness and respect. " +
  "Read only the text itself, nothing else:\n\n";

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Gemini TTS returns raw 16-bit PCM (audio/L16, usually 24 kHz mono).
// Browsers cannot play headerless PCM, so wrap it in a WAV container.
function pcmToWav(pcm: Uint8Array, sampleRate: number): Uint8Array {
  const channels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const wav = new Uint8Array(44 + pcm.length);
  const view = new DataView(wav.buffer);
  const writeText = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };
  writeText(0, "RIFF");
  view.setUint32(4, 36 + pcm.length, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // audio format: PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeText(36, "data");
  view.setUint32(40, pcm.length, true);
  wav.set(pcm, 44);
  // Soften overall loudness so names never sound shouted (Qasim, 2026-12-24).
  const gain = 0.45;
  for (let i = 44; i + 1 < wav.length; i += 2) {
    view.setInt16(i, Math.round(view.getInt16(i, true) * gain), true);
  }
  return wav;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return jsonError("Use POST with JSON body { \"text\": \"…\" }.", 405);
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return jsonError(
      "GEMINI_API_KEY secret is not set. In Supabase: Edge Functions → " +
        "dari-voice → Secrets, add GEMINI_API_KEY from Google AI Studio.",
      500,
    );
  }
  const model = Deno.env.get("GEMINI_TTS_MODEL") ||
    "gemini-3.1-flash-tts-preview";
  const voice = Deno.env.get("GEMINI_TTS_VOICE") || "Aoede";

  let text = "";
  try {
    const body = await req.json();
    text = typeof body?.text === "string" ? body.text.trim() : "";
  } catch {
    return jsonError("Request body must be JSON: { \"text\": \"…\" }.", 400);
  }
  if (!text) return jsonError("Missing \"text\" to speak.", 400);
  if (text.length > MAX_TEXT_LENGTH) {
    return jsonError(
      `Text is too long (${text.length} characters, max ${MAX_TEXT_LENGTH}). ` +
        "Send one ayah translation or one short announcement at a time.",
      413,
    );
  }

  /* Gemini TTS preview has a small per-minute quota and answers 429
   * under burst use (verified live 2026-12-25); retry twice with
   * backoff here so one quota hiccup does not drop the phone to its
   * device voice. NOTE: this file only takes effect after redeploying
   * the function (Supabase dashboard / CLI); the client-side retry +
   * persistent cache in quran-translation-voice.js works without it. */
  let geminiResponse: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) {
      await new Promise((r) => setTimeout(r, attempt === 1 ? 2000 : 5000));
    }
    try {
      geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            { parts: [{ text: STYLE_INSTRUCTION + text }] },
          ],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        }),
        },
      );
    } catch {
      geminiResponse = null;
      continue;
    }
    if (geminiResponse.ok || ![429, 500, 503].includes(geminiResponse.status)) {
      break;
    }
  }
  if (!geminiResponse) {
    return jsonError("Could not reach the Gemini voice service.", 502);
  }

  if (!geminiResponse.ok) {
    const detail = await geminiResponse.text().catch(() => "");
    return jsonError(
      `Gemini voice service answered ${geminiResponse.status}. ` +
        "Check GEMINI_API_KEY and GEMINI_TTS_MODEL. " +
        detail.slice(0, 300),
      502,
    );
  }

  const data = await geminiResponse.json().catch(() => null);
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const audioPart = parts.find(
    (part: { inlineData?: { data?: string; mimeType?: string } }) =>
      part?.inlineData?.data,
  );
  if (!audioPart) {
    return jsonError("Gemini returned no audio for this text.", 502);
  }

  const mimeType: string = audioPart.inlineData.mimeType || "";
  const bytes = base64ToBytes(audioPart.inlineData.data);

  // Already a playable container (wav/mp3/ogg): pass it through unchanged.
  if (/audio\/(wav|x-wav|mpeg|mp3|ogg)/i.test(mimeType)) {
    return new Response(bytes, {
      headers: {
        ...CORS_HEADERS,
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  // Raw PCM (audio/L16;rate=24000): wrap as WAV for the browser.
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  return new Response(pcmToWav(bytes, sampleRate), {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "audio/wav",
      "Cache-Control": "public, max-age=86400",
    },
  });
});
