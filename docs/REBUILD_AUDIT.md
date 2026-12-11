# Tadabbur Quran — Rebuild Audit

Audit date: 2026-12-10  
Baseline: `main` at `e5ad0e1eec84333f2654f1c6a8b32631f07d29d9`  
Working branch: `rebuild/full-app-audit`

## Safety and release policy

- Keep `main` unchanged during reconstruction.
- Do not push to `main`, run a Pages deployment, or reopen the public site until the owner explicitly approves release.
- Preserve the existing app and its features; do not replace it with an incomplete starter bundle.
- Quran text is canonical content: do not alter Arabic verse strings while fixing layout or controls.

## Confirmed findings from source inspection

### 1. Service-worker audio cache version mismatch

- `sw.js` uses cache name `tadabbur-quran-v92` for fetch-time audio caching.
- `short-adhan-playback.js` saves selected Adhan files into `tadabbur-quran-v86`.
- The service-worker audio fetch handler checks the v92 cache, not v86. Therefore the offline-save action and the active audio-serving cache do not use the same cache namespace. Verify and repair this before claiming offline Adhan works.

### 2. Byte-range matching in the service worker

- The audio range handler currently uses the regular expression `/^bytes=(\\d*)-(\\d*)$/`.
- In the checked source this is written with a doubled backslash in the regex literal, so it matches a literal backslash-plus-d rather than decimal digits. Normal byte-range requests such as `bytes=0-1023` will not match this expression.
- Correct the matcher and test normal, suffix, open-ended, invalid, and out-of-bounds ranges before claiming reliable iOS/offline audio playback.

### 3. Conflicting video-reader CSS overrides

- `index.html` contains many appended style blocks that successively override the same selectors, including `.qv-moon`, `.qv-ayah-panel`, and the mobile `.qv-stage`.
- Moon placement is successively set to different positions (including 32/34%, 38%, and finally 5% from the end-of-file rules). The last matching rule wins, which makes earlier placement fixes ineffective.
- Ayah panel positioning and dimensions are also repeatedly overridden across desktop and mobile rules.
- Consolidate these into one authoritative desktop rule set and one mobile rule set only after the intended layout is confirmed. Keep Arabic ayah and Bismillah content visible and separate from decorative moon/halo elements.

### 4. Adhan behavior and capability claims need verification

- The Adhan UI exposes six sound choices per prayer, while the playback module has separate general and Fajr-specific source maps. Some displayed choices fall back to the general audio source, and the Indonesia/Abdulrahman entries currently point to the same recording URL.
- The playback module explicitly supports foreground playback while the app is open; background/closed-app delivery depends on server push scheduling. The setup script's header also says it does not itself schedule background notifications.
- Audit the full server registration/scheduler path and each sound's provenance before describing background alerts or offline recordings as production-ready.

## Validation gates

1. Static HTML/CSS/JS checks and duplicate-ID/reference checks.
2. Quran dataset structural checks and independent source comparison; no silent edits to Arabic.
3. Verse-by-verse recitation mapping checks for every supported reciter.
4. Dari translation alignment, footnotes, attribution, and reuse-rights review.
5. Adhan source mapping, iOS foreground behavior, background push, and cache/range tests.
6. Qibla/location permission and compass behavior checks.
7. Video Quran: Arabic always visible; CC toggles translations only; desktop/mobile layout.
8. TV sender/receiver integration checks.
9. iPhone, iPad, and desktop responsive/PWA/service-worker checks.
10. Final owner review and explicit release approval before any public deployment.

This file records audit findings only. It does not claim that application code has been repaired or that the site has been redeployed.
