import SwiftUI
import AVFoundation

struct AdhanPlayerView: View {
    let prayer: PrayerSelection
    let sound: String
    @State private var player: AVPlayer?
    @State private var isPlaying = false
    @State private var errorMessage: String?

    private var audioURL: URL {
        let regular: [String: String] = [
            "mishary": "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Mishary_Al_Afasy_-_HQ_%28%D9%85%D8%B4%D8%A7%D8%B1%D9%8A_%D8%A7%D9%84%D8%B9%D9%81%D8%A7%D8%B3%D9%8A%29.mp3",
            "madinah": "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D8%AF%D9%86%D9%8A_-_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9%29.mp3",
            "makkah": "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_%28%D8%B9%D9%84%D9%8A_%D8%A8%D9%86_%D8%A3%D8%AD%D9%85%D8%AF_%D9%85%D9%84%D8%A7_-_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D9%83%D9%8A%29.mp3",
            "istanbul": "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Turkey_1_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%AA%D8%B1%D9%83%D9%8A%D8%A7%29.mp3",
            "alaqsa": "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Al_Aqsa_-_Jerusalem_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%A7%D9%84%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%A3%D9%82%D8%B5%D9%89_-_%D8%A7%D9%84%D9%82%D8%AF%D8%B3%29.mp3"
        ]
        let fajr = "https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Fajr_Al_Haram_Al_Madani_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%A7%D9%84%D9%81%D8%AC%D8%B1_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D8%AF%D9%86%D9%8A%29.mp3"
        return URL(string: prayer.name == "Fajr" && sound == "madinah" ? fajr : (regular[sound] ?? regular["mishary"]!))!
    }

    var body: some View {
        VStack(spacing: 22) {
            Text("تدبر القرآن").font(.largeTitle).foregroundStyle(.yellow)
            Text("اذان نماز (prayerTitle)").font(.title2)
            Text("برای آغاز پخش، دکمه را لمس کن.").foregroundStyle(.secondary)
            Button {
                if isPlaying {
                    player?.pause()
                    isPlaying = false
                } else {
                    do {
                        try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.duckOthers])
                        try AVAudioSession.sharedInstance().setActive(true)
                        let next = AVPlayer(url: audioURL)
                        player = next
                        next.play()
                        isPlaying = true
                    } catch {
                        errorMessage = "پخش اذان آغاز نشد؛ اتصال اینترنت را بررسی کن."
                    }
                }
            } label: {
                Label(isPlaying ? "توقف اذان" : "پخش اذان کامل", systemImage: isPlaying ? "pause.fill" : "play.fill")
                    .font(.title3).padding().frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            if let errorMessage { Text(errorMessage).foregroundStyle(.red) }
            Spacer()
        }
        .padding(28)
        .background(Color(red: 0.04, green: 0.12, blue: 0.09).ignoresSafeArea())
        .preferredColorScheme(.dark)
        .onDisappear { player?.pause() }
    }

    private var prayerTitle: String {
        ["Fajr":"فجر","Dhuhr":"ظهر","Asr":"عصر","Maghrib":"مغرب","Isha":"عشا"][prayer.name] ?? prayer.name
    }
}
