import SwiftUI
import UserNotifications

@main
struct TadabburQuranApp: App {
    @UIApplicationDelegateAdaptor(TadabburAppDelegate.self) private var appDelegate
    @StateObject private var notificationRouter = PrayerNotificationRouter.shared

    var body: some Scene {
        WindowGroup {
            QuranWebView()
                .ignoresSafeArea()
                .environmentObject(notificationRouter)
                .sheet(item: $notificationRouter.selectedPrayer) { prayer in
                    AdhanPlayerView(prayer: prayer, sound: notificationRouter.soundForSelectedPrayer)
                }
        }
    }
}

final class TadabburAppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        if let prayer = response.notification.request.content.userInfo["prayer"] as? String {
            DispatchQueue.main.async {
                PrayerNotificationRouter.shared.open(prayer: prayer)
            }
        }
        completionHandler()
    }
}

final class PrayerNotificationRouter: ObservableObject {
    static let shared = PrayerNotificationRouter()
    @Published var selectedPrayer: PrayerSelection?
    @Published var soundForSelectedPrayer = "mishary"

    func open(prayer: String) {
        let settings = UserDefaults.standard.dictionary(forKey: "tadabburNativePrayerSettings") ?? [:]
        let item = settings[prayer] as? [String: Any] ?? [:]
        soundForSelectedPrayer = item["sound"] as? String ?? "mishary"
        selectedPrayer = PrayerSelection(name: prayer)
    }
}

struct PrayerSelection: Identifiable {
    let name: String
    var id: String { name }
}
