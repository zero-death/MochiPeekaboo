import Foundation
import WebKit

/// Serves the bundled offline WebApp directory over the custom `mochi://app/...` scheme.
/// Supports proper MIME types and HTTP Byte-Range (206 Partial Content) requests for audio.
final class LocalBundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let webRootURL: URL
    private let lock = NSLock()
    private var stoppedTaskIds = Set<ObjectIdentifier>()

    private static let mimeTypes: [String: String] = [
        "html": "text/html; charset=utf-8",
        "htm": "text/html; charset=utf-8",
        "js": "application/javascript; charset=utf-8",
        "css": "text/css; charset=utf-8",
        "json": "application/json; charset=utf-8",
        "mp3": "audio/mpeg",
        "wav": "audio/wav",
        "m4a": "audio/mp4",
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "svg": "image/svg+xml",
        "ico": "image/x-icon",
        "woff2": "font/woff2"
    ]

    override init() {
        let base = Bundle.main.resourceURL ?? Bundle.main.bundleURL
        self.webRootURL = base.appendingPathComponent("WebApp", isDirectory: true).standardizedFileURL
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        let taskId = ObjectIdentifier(urlSchemeTask)
        guard let url = urlSchemeTask.request.url else {
            finishWithStatus(urlSchemeTask, taskId: taskId, url: URL(string: "mochi://app/")!, status: 400)
            return
        }

        var relativePath = url.path
        while relativePath.hasPrefix("/") {
            relativePath.removeFirst()
        }
        if relativePath.isEmpty {
            relativePath = "index.html"
        }

        let targetURL = webRootURL.appendingPathComponent(relativePath).standardizedFileURL
        let rootPrefix = webRootURL.path.hasSuffix("/") ? webRootURL.path : webRootURL.path + "/"
        guard targetURL.path.hasPrefix(rootPrefix),
              FileManager.default.fileExists(atPath: targetURL.path) else {
            finishWithStatus(urlSchemeTask, taskId: taskId, url: url, status: 404)
            return
        }

        guard let fileData = try? Data(contentsOf: targetURL, options: .mappedIfSafe) else {
            finishWithStatus(urlSchemeTask, taskId: taskId, url: url, status: 500)
            return
        }

        let ext = targetURL.pathExtension.lowercased()
        let contentType = Self.mimeTypes[ext] ?? "application/octet-stream"
        let totalLength = fileData.count

        if let rangeHeader = urlSchemeTask.request.value(forHTTPHeaderField: "Range"),
           let (start, end) = parseByteRange(rangeHeader, totalLength: totalLength) {
            let chunk = fileData.subdata(in: start..<(end + 1))
            let headers: [String: String] = [
                "Content-Type": contentType,
                "Accept-Ranges": "bytes",
                "Content-Range": "bytes \(start)-\(end)/\(totalLength)",
                "Content-Length": "\(chunk.count)",
                "Cache-Control": "public, max-age=86400"
            ]
            sendResponse(urlSchemeTask, taskId: taskId, url: url, status: 206, headers: headers, body: chunk)
            return
        }

        let headers: [String: String] = [
            "Content-Type": contentType,
            "Accept-Ranges": "bytes",
            "Content-Length": "\(totalLength)",
            "Cache-Control": "public, max-age=86400"
        ]
        sendResponse(urlSchemeTask, taskId: taskId, url: url, status: 200, headers: headers, body: fileData)
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        let taskId = ObjectIdentifier(urlSchemeTask)
        lock.lock()
        stoppedTaskIds.insert(taskId)
        lock.unlock()
    }

    private func isStopped(_ taskId: ObjectIdentifier) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return stoppedTaskIds.contains(taskId)
    }

    private func clearStopped(_ taskId: ObjectIdentifier) {
        lock.lock()
        stoppedTaskIds.remove(taskId)
        lock.unlock()
    }

    private func sendResponse(
        _ task: WKURLSchemeTask,
        taskId: ObjectIdentifier,
        url: URL,
        status: Int,
        headers: [String: String],
        body: Data
    ) {
        guard !isStopped(taskId) else {
            clearStopped(taskId)
            return
        }
        guard let response = HTTPURLResponse(
            url: url,
            statusCode: status,
            httpVersion: "HTTP/1.1",
            headerFields: headers
        ) else {
            task.didFailWithError(NSError(domain: "LocalBundleSchemeHandler", code: status))
            return
        }
        task.didReceive(response)
        if !isStopped(taskId) {
            task.didReceive(body)
        }
        if !isStopped(taskId) {
            task.didFinish()
        }
        clearStopped(taskId)
    }

    private func finishWithStatus(_ task: WKURLSchemeTask, taskId: ObjectIdentifier, url: URL, status: Int) {
        let headers = [
            "Content-Type": "text/plain; charset=utf-8",
            "Content-Length": "0"
        ]
        sendResponse(task, taskId: taskId, url: url, status: status, headers: headers, body: Data())
    }

    private func parseByteRange(_ header: String, totalLength: Int) -> (Int, Int)? {
        guard totalLength > 0 else { return nil }
        let trimmed = header.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmed.hasPrefix("bytes=") else { return nil }
        let spec = String(trimmed.dropFirst("bytes=".count))
        let parts = spec.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }

        let startPart = parts[0].trimmingCharacters(in: .whitespaces)
        let endPart = parts[1].trimmingCharacters(in: .whitespaces)

        if startPart.isEmpty {
            guard let suffix = Int(endPart), suffix > 0 else { return nil }
            let start = max(0, totalLength - suffix)
            return (start, totalLength - 1)
        }

        guard let start = Int(startPart), start >= 0, start < totalLength else { return nil }
        let end: Int
        if endPart.isEmpty {
            end = totalLength - 1
        } else if let parsedEnd = Int(endPart) {
            end = min(parsedEnd, totalLength - 1)
        } else {
            return nil
        }

        guard start <= end else { return nil }
        return (start, end)
    }
}
