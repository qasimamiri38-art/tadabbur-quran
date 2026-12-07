import Foundation
import UserNotifications

final class PrayerNotificationManager {
    static let shared = PrayerNotificationManager()
    private let center = UNUserNotificationCenter.current()
    private let prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]
    private let queue = DispatchQueue(label: "tadabbur.prayer.notifications")

    private init() {
        center.requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }
    }

    func updateSchedule(timings: [String: Any], settings: [String: Any], timeZoneName: String) {
        UserDefaults.standard.set(settings, forKey: "tadabburNativePrayerSettings")
        queue.async {
            guard let zone = TimeZone(identifier: timeZoneName) else { return }
            self.center.getNotificationSettings { permission in
                guard permission.authorizationStatus == .authorized ||
                      permission.authorizationStatus == .provisional else { return }
                self.center.removeAllPendingNotificationRequests()
                let now = Date()
                var requests: [UNNotificationRequest] = []
                let calendar = Calendar(identifier: .gregorian)

                for dayOffset in 0..<1 {
                    guard let day = calendar.date(byAdding: .day, value: dayOffset, to: now) else { continue }
                    for prayer in self.prayers {
                        let config = settings[prayer] as? [String: Any] ?? [:]
                        if let enabled = config["enabled"] as? Bool, !enabled { continue }
                        let type = config["type"] as? String ?? "silent"
                        if type == "none" { continue }
                        guard let rawTime = timings[prayer] as? String,
                              let components = self.timeComponents(rawTime) else { continue }
                        var dateComponents = calendar.dateComponents([.year, .month, .day], from: day)
                        dateComponents.timeZone = zone
                        dateComponents.hour = components.hour
                        dateComponents.minute = components.minute
                        guard let fireDate = calendar.date(from: dateComponents), fireDate > now else { continue }

                        let content = UNMutableNotificationContent()
                        content.title = "وقت نماز (self.localizedName(prayer))"
                        content.body = type == "silent" ? "وقت نماز فرا رسیده است." : "برای شنیدن اذان کامل، تدبر القرآن را باز کنید."
                        content.sound = type == "silent" ? nil : .default
                        content.userInfo = ["prayer": prayer, "openAdhan": true]
                        let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: false)
                        let request = UNNotificationRequest(identifier: "tadabbur-\(prayer)-\(dayOffset)", content: content, trigger: trigger)
                        requests.append(request)
                    }
                }
                // Only schedule today's times. The website currently supplies today's calculated times, not a reliable seven-day forecast.
                for request in requests { self.center.add(request) }
            }
        }
    }

    private func timeComponents(_ value: String) -> (hour: Int, minute: Int)? {
        let parts = value.split(separator: ":")
        guard parts.count >= 2, let hour = Int(parts[0]), let minute = Int(parts[1]),
              (0...23).contains(hour), (0...59).contains(minute) else { return nil }
        return (hour, minute)
    }

    private func localizedName(_ prayer: String) -> String {
        let names = ["Fajr": "فجر", "Dhuhr": "ظهر", "Asr": "عصر", "Maghrib": "مغرب", "Isha": "عشا"]
        return names[prayer] ?? prayer
    }
}
