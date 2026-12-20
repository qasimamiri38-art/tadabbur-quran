import SwiftUI

@main
struct TadabburQuranApp: App {
    var body: some Scene {
        WindowGroup {
            TadabburWebView()
                .ignoresSafeArea()
        }
    }
}
