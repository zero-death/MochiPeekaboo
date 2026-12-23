import UIKit
import WebKit

private final class WeakScriptMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var target: WKScriptMessageHandler?

    init(target: WKScriptMessageHandler) {
        self.target = target
        super.init()
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(userContentController, didReceive: message)
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler, UIScrollViewDelegate {
    private var webView: WKWebView!
    private let audioManager = NativeAudioManager()
    private var splashView: UIView?
    private var didHideSplash = false

    override var prefersStatusBarHidden: Bool {
        return true
    }

    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge {
        return .all
    }

    override var prefersHomeIndicatorAutoHidden: Bool {
        return false
    }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        return [.landscapeLeft, .landscapeRight]
    }

    override var shouldAutorotate: Bool {
        return true
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.208, green: 0.714, blue: 0.902, alpha: 1.0) // #35B6E6

        audioManager.onVoiceEnded = { [weak self] token, ok in
            DispatchQueue.main.async {
                self?.notifyVoiceEnded(token: token, ok: ok)
            }
        }

        setupWebView()
        setupSplashOverlay()
        loadGame()

        // Safety fallback so splash never lingers even on slow older iPads
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.8) { [weak self] in
            self?.hideSplashIfNeeded()
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
        setNeedsStatusBarAppearanceUpdate()
    }

    deinit {
        audioManager.stopVoice()
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "mochiAudio")
    }

    private func setupWebView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(LocalBundleSchemeHandler(), forURLScheme: "mochi")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(WeakScriptMessageHandler(target: self), name: "mochiAudio")

        let wv = WKWebView(frame: view.bounds, configuration: config)
        wv.translatesAutoresizingMaskIntoConstraints = false
        wv.navigationDelegate = self
        wv.isOpaque = false
        wv.backgroundColor = UIColor(red: 0.208, green: 0.714, blue: 0.902, alpha: 1.0)
        wv.allowsLinkPreview = false
        wv.allowsBackForwardNavigationGestures = false

        // Physically lock out all scrolling, bouncing, pinch-zoom, and double-tap zoom!
        let sv = wv.scrollView
        sv.delegate = self
        sv.isScrollEnabled = false
        sv.bounces = false
        sv.bouncesZoom = false
        sv.minimumZoomScale = 1.0
        sv.maximumZoomScale = 1.0
        sv.zoomScale = 1.0
        sv.showsHorizontalScrollIndicator = false
        sv.showsVerticalScrollIndicator = false
        sv.contentInsetAdjustmentBehavior = .never
        sv.pinchGestureRecognizer?.isEnabled = false

        view.addSubview(wv)
        NSLayoutConstraint.activate([
            wv.topAnchor.constraint(equalTo: view.topAnchor),
            wv.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            wv.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            wv.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])

        self.webView = wv
    }

    private func setupSplashOverlay() {
        let overlay = UIView(frame: view.bounds)
        overlay.translatesAutoresizingMaskIntoConstraints = false
        overlay.backgroundColor = UIColor(red: 1.0, green: 0.965, blue: 0.910, alpha: 1.0) // #FFF6E8

        let stack = UIStackView()
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false

        if let iconURL = Bundle.main.url(
            forResource: "icon-512",
            withExtension: "png",
            subdirectory: "WebApp/assets/icons"
        ),
           let iconImage = UIImage(contentsOfFile: iconURL.path) {
            let imageView = UIImageView(image: iconImage)
            imageView.contentMode = .scaleAspectFit
            imageView.layer.cornerRadius = 36
            imageView.layer.masksToBounds = true
            imageView.translatesAutoresizingMaskIntoConstraints = false
            NSLayoutConstraint.activate([
                imageView.widthAnchor.constraint(equalToConstant: 156),
                imageView.heightAnchor.constraint(equalToConstant: 156)
            ])
            stack.addArrangedSubview(imageView)
        }

        let titleLabel = UILabel()
        titleLabel.text = "Peekaboo Mochi!"
        titleLabel.font = UIFont.systemFont(ofSize: 30, weight: .heavy)
        titleLabel.textColor = UIColor(red: 0.231, green: 0.169, blue: 0.145, alpha: 1.0)
        stack.addArrangedSubview(titleLabel)

        overlay.addSubview(stack)
        view.addSubview(overlay)

        NSLayoutConstraint.activate([
            overlay.topAnchor.constraint(equalTo: view.topAnchor),
            overlay.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            overlay.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            overlay.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            stack.centerXAnchor.constraint(equalTo: overlay.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: overlay.centerYAnchor)
        ])

        self.splashView = overlay
    }

    private func hideSplashIfNeeded() {
        guard !didHideSplash, let splash = splashView else { return }
        didHideSplash = true
        UIView.animate(withDuration: 0.32, animations: {
            splash.alpha = 0
        }, completion: { _ in
            splash.removeFromSuperview()
            self.splashView = nil
        })
    }

    private func loadGame() {
        guard let url = URL(string: "mochi://app/index.html") else { return }
        webView.load(URLRequest(url: url))
    }

    // MARK: - UIScrollViewDelegate (Zero Zoom Guarantee)

    func viewForZooming(in scrollView: UIScrollView) -> UIView? {
        return nil
    }

    func scrollViewDidScroll(_ scrollView: UIScrollView) {
        if scrollView.contentOffset != .zero {
            scrollView.contentOffset = .zero
        }
    }

    // MARK: - WKNavigationDelegate

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        webView.scrollView.zoomScale = 1.0
        webView.scrollView.contentOffset = .zero
        hideSplashIfNeeded()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadGame()
    }

    // MARK: - WKScriptMessageHandler (Native iPad Audio Bridge)

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "mochiAudio",
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else {
            return
        }

        switch action {
        case "ensureSession":
            audioManager.ensureSession()
        case "stopVoice":
            audioManager.stopVoice()
        case "playVoice":
            let voiceId = (body["voiceId"] as? String) ?? ""
            let token = (body["token"] as? NSNumber)?.intValue ?? 0
            let volume = (body["volume"] as? NSNumber)?.floatValue ?? 1.0
            audioManager.playVoice(voiceId: voiceId, token: token, volume: volume)
        default:
            break
        }
    }

    // MARK: - Native -> JS Callbacks

    private func notifyVoiceEnded(token: Int, ok: Bool) {
        let js = "window.MochiAudio && window.MochiAudio._onNativeVoiceEnded(\(token), \(ok ? "true" : "false"));"
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }

    func notifyAudioRecover() {
        audioManager.ensureSession()
        let js = "window.MochiAudio && window.MochiAudio._onNativeAudioRecover && window.MochiAudio._onNativeAudioRecover();"
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }
}
