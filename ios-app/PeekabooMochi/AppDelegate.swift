import UIKit
import AVFoundation

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    private weak var gameViewController: GameViewController?

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        NativeAudioManager.configureAudioSession()
        registerAudioSessionObservers()

        let window = UIWindow(frame: UIScreen.main.bounds)
        let vc = GameViewController()
        self.gameViewController = vc
        window.rootViewController = vc
        window.makeKeyAndVisible()
        self.window = window
        return true
    }

    func application(
        _ application: UIApplication,
        supportedInterfaceOrientationsFor window: UIWindow?
    ) -> UIInterfaceOrientationMask {
        return [.landscapeLeft, .landscapeRight]
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        NativeAudioManager.configureAudioSession()
        gameViewController?.notifyAudioRecover()
    }

    private func registerAudioSessionObservers() {
        let nc = NotificationCenter.default
        nc.addObserver(
            self,
            selector: #selector(handleAudioInterruption(_:)),
            name: AVAudioSession.interruptionNotification,
            object: AVAudioSession.sharedInstance()
        )
        nc.addObserver(
            self,
            selector: #selector(handleAudioRouteChange(_:)),
            name: AVAudioSession.routeChangeNotification,
            object: AVAudioSession.sharedInstance()
        )
        nc.addObserver(
            self,
            selector: #selector(handleMediaServicesReset(_:)),
            name: AVAudioSession.mediaServicesWereResetNotification,
            object: nil
        )
    }

    @objc private func handleAudioInterruption(_ notification: Notification) {
        guard let info = notification.userInfo,
              let typeRaw = info[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: typeRaw) else {
            return
        }
        if type == .ended {
            NativeAudioManager.configureAudioSession()
            DispatchQueue.main.async { [weak self] in
                self?.gameViewController?.notifyAudioRecover()
            }
        }
    }

    @objc private func handleAudioRouteChange(_ notification: Notification) {
        NativeAudioManager.configureAudioSession()
        DispatchQueue.main.async { [weak self] in
            self?.gameViewController?.notifyAudioRecover()
        }
    }

    @objc private func handleMediaServicesReset(_ notification: Notification) {
        NativeAudioManager.configureAudioSession()
        DispatchQueue.main.async { [weak self] in
            self?.gameViewController?.notifyAudioRecover()
        }
    }
}
