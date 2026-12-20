import Foundation
import WebKit

@MainActor
final class TadabburAudioSessionBridge: NSObject, WKScriptMessageHandlerWithReply {
    private let player: TadabburAirPlayPlayer

    init(player: TadabburAirPlayPlayer) {
        self.player = player
    }

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard message.body as? String == "prepareForVoiceCapture" else {
            replyHandler(["ok": false, "message": "درخواست تنظیم صدا نامعتبر است."], nil)
            return
        }

        do {
            try player.prepareForVoiceCapture()
            replyHandler(["ok": true], nil)
        } catch {
            replyHandler(["ok": false, "message": error.localizedDescription], nil)
        }
    }
}
