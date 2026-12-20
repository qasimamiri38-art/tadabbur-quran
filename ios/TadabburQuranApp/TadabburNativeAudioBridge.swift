import Foundation
import WebKit
import AVFoundation

@MainActor
final class TadabburNativeAudioBridge: NSObject, WKScriptMessageHandlerWithReply {
    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard message.body as? String == "prepareForVoiceCapture" else {
            replyHandler(["ok": false, "message": "درخواست تنظیم صدا نامعتبر است."], nil)
            return
        }

        AVAudioSession.sharedInstance().requestRecordPermission { granted in
            guard granted else {
                replyHandler(["ok": false, "message": "اجازهٔ میکروفون از تنظیمات iOS داده نشده است."], nil)
                return
            }

            do {
                let session = AVAudioSession.sharedInstance()
                try session.setActive(false, options: .notifyOthersOnDeactivation)
                try session.setCategory(
                    .playAndRecord,
                    mode: .voiceChat,
                    options: [.defaultToSpeaker, .allowBluetooth]
                )
                try session.setActive(true, options: [])
                replyHandler(["ok": true], nil)
            } catch {
                replyHandler(["ok": false, "message": error.localizedDescription], nil)
            }
        }
    }
}
