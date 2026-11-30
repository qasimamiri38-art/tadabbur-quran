# Native device-capability foundation

This folder is isolated groundwork for native Android/iOS capabilities. It is intentionally not imported by `index.html`, the service worker, or the current PWA. The existing web app remains the production experience.

## What is included
- `android/TadabburHaptics.kt`: Android vibration helper using the system vibrator service.
- `ios/TadabburHaptics.swift`: iOS foreground haptic helper using UIKit feedback generators.

## Integration still required
These are native source helpers, not a complete installable app or Capacitor plugin. They must be added to a real Android/iOS app target and exposed to the shared web UI through a reviewed native bridge. Do not call them from the web app until that bridge exists.

## Platform limitations
- Android vibration requires device hardware and the app's `VIBRATE` manifest permission; system settings and device policies may suppress it.
- iOS haptic feedback is not equivalent to arbitrary continuous vibration. UIKit feedback is brief and should be triggered by a user-visible app interaction. iOS does not guarantee prayer-time haptics while an app is suspended or terminated.
- Web/PWA remains a separate fallback and must report unsupported vibration honestly.

## Safety rule
Do not merge or release this foundation as a user-facing feature until it is integrated, built, and tested on physical iPhone and Android devices. The production web/PWA files must remain unchanged during this work.
