# Tadabbur Quran — Native iOS app

This folder contains a native WKWebView iOS app wrapper for the Tadabbur Quran web app, plus the native AirPlay playback groundwork.

## Important architecture boundary

The production site is available at GitHub Pages. The native app opens that site inside `WKWebView`, registers the microphone audio-session bridge, and keeps the microphone and live-voice flow compatible with iOS.

For the requested YouTube-like behavior, the native iOS app must play an audiovisual HLS/MP4 stream through AVPlayer. The stream's video frames must render the Tadabbur Quran screen (green/gold theme, Uthmani ayah text, active-ayah highlight), and its audio track must contain the selected reciter. Once the user chooses the Samsung TV in Apple's AirPlay route picker, the TV receives the audiovisual stream; the phone can then go to the background while playback continues, subject to the TV/network and iOS playback session remaining available.

## Included

- `TadabburAirPlayPlayer.swift`: AVPlayer setup, AirPlay external playback, background-capable playback session, and lock-screen/remote play-pause-stop commands.
- `TadabburAirPlayRouteButton`: Apple's native AirPlay destination picker.
- `TadabburQuran.xcodeproj/project.pbxproj`: native iOS app project.
- `TadabburQuranApp/TadabburQuranApp.swift`: app entry point.
- `TadabburQuranApp/TadabburWebView.swift`: secure in-app web view and native bridge.
- `TadabburQuranApp/TadabburNativeAudioBridge.swift`: iOS microphone and audio-session setup.
- `TadabburQuranApp/Info.plist`: microphone, camera, and app metadata.

## Build in Xcode

1. Open `ios/TadabburQuran.xcodeproj` on a Mac.
2. Choose the `TadabburQuran` target.
3. Set a unique Bundle Identifier and your Apple Development Team.
4. Connect an iPhone or iPad and enable Developer Mode.
5. Build and run.
6. When Safari or the app asks for microphone access, approve it.

The app loads `https://qasimamiri38-art.github.io/tadabbur-quran/` directly, so web fixes and published GitHub Pages updates appear in the app after refreshing or reopening it.

## Still required before this is a working user feature

1. Enable **Background Modes → Audio, AirPlay, and Picture in Picture** for the target if native AirPlay playback is used.
2. Build the Quran audiovisual stream generator. It must produce an HLS or MP4 asset with the Quran design as video and the selected reciter as audio. Do not point AVPlayer at the existing MP3-only ayah audio and expect the Quran page to appear.
3. Connect the existing web app's selected surah, reciter, and ayah progress to the native player.
4. Test on the user's Samsung AirPlay TV and an iPhone/iPad, including lock-screen/background playback.

Apple references:
- https://developer.apple.com/documentation/avfoundation/configuring-your-app-for-media-playback
- https://developer.apple.com/documentation/avfoundation/avplayer
- https://developer.apple.com/design/human-interface-guidelines/airplay

This is implementation groundwork, not a deployed or device-tested feature.
