import SwiftUI
import WebKit

struct QuranWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let controller = WKUserContentController()
        controller.add(context.coordinator, name: "prayerSettings")
        let bridge = """
        (function() {
          function sendPrayerData() {
            try {
              const times = JSON.parse(localStorage.getItem('tadabburPrayerAutoSetup') || 'null');
              const settings = JSON.parse(localStorage.getItem('tadabburAdhanSettings') || '{}');
              if (times && times.timings && times.timeZone) {
                window.webkit.messageHandlers.prayerSettings.postMessage({
                  timings: times.timings,
                  timeZone: times.timeZone,
                  date: times.date || '',
                  settings: settings
                });
              }
            } catch (e) { console.warn('Native prayer bridge:', e); }
          }
          const originalSetItem = Storage.prototype.setItem;
          Storage.prototype.setItem = function(key, value) {
            originalSetItem.apply(this, arguments);
            if (key === 'tadabburPrayerAutoSetup' || key === 'tadabburAdhanSettings') {
              setTimeout(sendPrayerData, 250);
            }
          };
          window.addEventListener('load', sendPrayerData);
          document.addEventListener('visibilitychange', function() {
            if (!document.hidden) sendPrayerData();
          });
          setTimeout(sendPrayerData, 1200);
        })();
        """
        controller.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let config = WKWebViewConfiguration()
        config.userContentController = controller
        let webView = WKWebView(frame: .zero, configuration: config)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.load(URLRequest(url: URL(string: "https://qasimamiri38-art.github.io/tadabbur-quran/")!))
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler {
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "prayerSettings",
                  let payload = message.body as? [String: Any],
                  let timings = payload["timings"] as? [String: Any],
                  let settings = payload["settings"] as? [String: Any],
                  let zoneName = payload["timeZone"] as? String else { return }
            PrayerNotificationManager.shared.updateSchedule(timings: timings, settings: settings, timeZoneName: zoneName)
        }
    }
}
