import UIKit

/// iOS foreground haptic feedback helper.
///
/// UIKit haptics are brief tactile cues, not a guarantee of a long vibration
/// pattern. Call from a user-visible foreground flow; iOS may suppress haptics
/// based on device settings, hardware, and system policy.
@MainActor
final class TadabburHaptics {
    func isSupported() -> Bool {
        // UIKit does not expose a reliable public capability query for every
        // haptic engine/device combination. Treat this as availability of the
        // API, not a promise that the device will physically vibrate.
        return true
    }

    func playPrayerReminderCue() {
        let first = UIImpactFeedbackGenerator(style: .heavy)
        first.prepare()
        first.impactOccurred()

        // A second brief cue is intentionally separate. Do not use timers to
        // attempt background or suspended-app vibration.
        let second = UINotificationFeedbackGenerator()
        second.prepare()
        second.notificationOccurred(.warning)
    }
}
