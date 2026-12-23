import Foundation
import AVFoundation

/// Hardware-backed native iPad voice playback using AVAudioPlayer directly from the app bundle.
/// Eliminates WebKit audio dropouts, autoplay blocks, LAN stalls, and mute-switch silence.
final class NativeAudioManager: NSObject, AVAudioPlayerDelegate {
    private var currentPlayer: AVAudioPlayer?
    private var currentToken: Int = 0
    private var dataCache: [String: Data] = [:]

    var onVoiceEnded: ((Int, Bool) -> Void)?

    static func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        do {
            // .playback plays reliably even if the iPad silent switch is enabled.
            // .mixWithOthers ensures native AVAudioPlayer never interrupts WKWebView's WebAudio BGM/SFX.
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Non-fatal; next interaction will retry activation.
        }
    }

    func ensureSession() {
        Self.configureAudioSession()
    }

    func playVoice(voiceId: String, token: Int, volume: Float) {
        let safeId = sanitizeVoiceId(voiceId)
        guard !safeId.isEmpty else {
            onVoiceEnded?(token, false)
            return
        }

        stopVoice()
        ensureSession()

        guard let audioData = loadVoiceData(safeId) else {
            onVoiceEnded?(token, false)
            return
        }

        do {
            let player = try AVAudioPlayer(data: audioData, fileTypeHint: AVFileType.mp3.rawValue)
            player.delegate = self
            player.volume = min(1.0, max(0.05, volume))
            player.prepareToPlay()

            currentPlayer = player
            currentToken = token

            if !player.play() {
                currentPlayer = nil
                onVoiceEnded?(token, false)
            }
        } catch {
            currentPlayer = nil
            onVoiceEnded?(token, false)
        }
    }

    func stopVoice() {
        if let player = currentPlayer {
            player.delegate = nil
            player.stop()
            currentPlayer = nil
        }
    }

    func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        guard player === currentPlayer else { return }
        let finishedToken = currentToken
        currentPlayer = nil
        onVoiceEnded?(finishedToken, true)
    }

    func audioPlayerDecodeErrorDidOccur(_ player: AVAudioPlayer, error: Error?) {
        guard player === currentPlayer else { return }
        let failedToken = currentToken
        currentPlayer = nil
        onVoiceEnded?(failedToken, false)
    }

    private func sanitizeVoiceId(_ raw: String) -> String {
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "_-"))
        return String(raw.unicodeScalars.filter { allowed.contains($0) })
    }

    private func loadVoiceData(_ safeId: String) -> Data? {
        if let cached = dataCache[safeId] {
            return cached
        }
        guard let url = Bundle.main.url(
            forResource: safeId,
            withExtension: "mp3",
            subdirectory: "WebApp/assets/audio/en"
        ) else {
            return nil
        }
        guard let data = try? Data(contentsOf: url) else {
            return nil
        }
        dataCache[safeId] = data
        return data
    }
}
