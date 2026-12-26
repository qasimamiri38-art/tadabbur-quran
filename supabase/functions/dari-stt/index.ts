// Tadabbur Quran — "dari-stt" Supabase Edge Function.
//
// Transcribes a short spoken Dari command for the blind voice guide.
// The client (dari-voice-guide.js) uses this only as a fallback when
// the browser has no working SpeechRecognition — notably in-app
// WKWebView browsers on iOS (webkitSpeechRecognition exists but
// answers "service-not-allowed", WebKit bug 239816) and installed
// iOS PWAs. It records ~6 seconds with MediaRecorder and posts the
// clip here; the transcript runs through the same command routing.
//
// Deploy (once): Supabase dashboard → Edge Functions → deploy
// "dari-stt" from this file, or:  supabase functions deploy dari-stt
// Secrets (already set for dari-voice; never in this repo):
//   GEMINI_API_KEY   required — from Google AI Studio
// Optional:
//   GEMINI_STT_MODEL default "gemini-3.5-flash-lite"
//
// Request:  POST { "audio": "<base64>", "mimeType": "audio/mp4" }
// Response: { "text": "…" }  (empty text = nothing understood)

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/* ~6 seconds of compressed speech is well under this; the cap only
 * stops abuse / accidental huge uploads. */
const MAX_AUDIO_BASE64_LENGTH = 2_800_000;

const PROMPT =
  "Transcribe this short spoken command exactly as spoken. The speaker " +
  "speaks Afghan Dari (fa-AF), sometimes Persian. Commands are things " +
  "like: «سلام تدبر», «سورهٔ یاسین را پخش کن», «سه», «نام سوره‌ها را " +
  "بشنوید», «صدا را توقف دهید», «قاری العفاسی». Reply with ONLY the " +
  "transcribed words, no punctuation commentary, no translation. If " +
  "there is no intelligible speech, reply with an empty string.";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return json({ error: "Use POST { audio, mimeType }." }, 405);
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return json(
      { error: "GEMINI_API_KEY secret is not set for dari-stt." },
      500,
    );
  }
  const model = Deno.env.get("GEMINI_STT_MODEL") || "gemini-3.5-flash-lite";

  let audio = "";
  let mimeType = "audio/mp4";
  try {
    const body = await req.json();
    audio = typeof body?.audio === "string" ? body.audio : "";
    if (typeof body?.mimeType === "string" && body.mimeType) {
      mimeType = body.mimeType.split(";")[0].trim();
    }
  } catch {
    return json({ error: "Request body must be JSON." }, 400);
  }
  if (!audio) return json({ error: "Missing \"audio\" (base64)." }, 400);
  if (audio.length > MAX_AUDIO_BASE64_LENGTH) {
    return json({ error: "Audio clip is too large." }, 413);
  }
  if (!/^audio\/(mp4|mpeg|mp3|webm|ogg|wav|x-wav|aac|flac)$/i.test(mimeType)) {
    return json({ error: `Unsupported mimeType: ${mimeType}` }, 415);
  }

  let geminiResponse: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) {
      await new Promise((r) => setTimeout(r, attempt === 1 ? 1500 : 4000));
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
              {
                parts: [
                  { text: PROMPT },
                  { inlineData: { mimeType, data: audio } },
                ],
              },
            ],
            generationConfig: { temperature: 0 },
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
    return json({ error: "Could not reach the transcription service." }, 502);
  }
  if (!geminiResponse.ok) {
    const detail = await geminiResponse.text().catch(() => "");
    return json(
      {
        error:
          `Transcription service answered ${geminiResponse.status}. ` +
          detail.slice(0, 300),
      },
      502,
    );
  }

  const data = await geminiResponse.json().catch(() => null);
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .map((part: { text?: string }) => part?.text || "")
    .join(" ")
    .trim();
  return json({ text });
});
