import SwiftUI

@main
struct TadabburQuranApp: App {
    var body: some Scene {
        WindowGroup {
            QuranWebView()
                .ignoresSafeArea()
        }
    }
}
