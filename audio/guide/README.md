# Bundled Dari guide clips

Pre-generated MP3 clips for the fixed blind-guide texts (welcome + five
commands, help, common answers), stored base64 (`.b64`) because the
GitHub connector only pushes UTF-8 text. `quran-translation-voice.js`
decodes them to a Blob and plays them with no cloud quota and no
device TTS — the Gemini free tier allows only ~10 TTS requests/day,
which kept dropping the guide to the iPhone device voice («داد داد»).

Current voice: Microsoft fa-IR-DilaraNeural (female Persian), generated
2026-12-25 because the Gemini quota was exhausted that day. To switch
to the cloud Dari voice (Aoede) later, regenerate each clip from the
Supabase `dari-voice` endpoint after the daily quota resets (batch
texts under the 1200-char limit, split on silence), re-encode to
32 kbps mono MP3, base64-encode, and replace these files 1:1 — no code
change needed. Exact texts are the keys of `BUNDLED_CLIPS` in
`quran-translation-voice.js`.
