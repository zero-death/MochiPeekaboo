import functools
import http.server
import mimetypes
import os
import re
import socket
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 8090

mimetypes.add_type("audio/mpeg", ".mp3")
mimetypes.add_type("application/manifest+json", ".json")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("image/png", ".png")

RANGE_RE = re.compile(r"^bytes=(\d*)-(\d*)$")


class ThreadedRangeHandler(http.server.SimpleHTTPRequestHandler):
    """Multi-threaded static server with HTTP Range (206) support for iPad Safari audio."""

    protocol_version = "HTTP/1.1"

    def end_headers(self):
        path_lower = self.path.split("?", 1)[0].lower()
        if path_lower.endswith((".mp3", ".png", ".svg")):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
            self.send_header("Cache-Control", "no-cache, must-revalidate")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def send_head(self):
        range_header = self.headers.get("Range")
        if not range_header:
            return super().send_head()

        path = self.translate_path(self.path)
        if os.path.isdir(path) or not os.path.isfile(path):
            return super().send_head()

        match = RANGE_RE.match(range_header.strip())
        if not match:
            return super().send_head()

        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        fs = os.fstat(f.fileno())
        file_len = fs.st_size
        start_str, end_str = match.groups()

        if start_str == "" and end_str == "":
            f.close()
            return super().send_head()

        if start_str == "":
            suffix = int(end_str)
            start = max(0, file_len - suffix)
            end = file_len - 1
        else:
            start = int(start_str)
            end = int(end_str) if end_str != "" else file_len - 1

        if start >= file_len or start > end:
            f.close()
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{file_len}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        end = min(end, file_len - 1)
        length = end - start + 1
        ctype = self.guess_type(path)

        self.send_response(206)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Range", f"bytes {start}-{end}/{file_len}")
        self.send_header("Content-Length", str(length))
        self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
        self.end_headers()

        f.seek(start)
        self._range_remaining = length
        return f

    def copyfile(self, source, outputfile):
        remaining = getattr(self, "_range_remaining", None)
        if remaining is None:
            try:
                super().copyfile(source, outputfile)
            except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
                pass
            return

        self._range_remaining = None
        buf_size = 64 * 1024
        try:
            while remaining > 0:
                chunk = source.read(min(buf_size, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass

    def log_message(self, format, *args):
        print(f"[8090] {self.address_string()} - {format % args}")


class ReusableThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def get_lan_ips() -> list[str]:
    ips = []
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith("127.") and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            primary = s.getsockname()[0]
            if primary not in ips:
                ips.insert(0, primary)
    except Exception:
        pass
    return ips


def main():
    handler = functools.partial(ThreadedRangeHandler, directory=str(ROOT))
    with ReusableThreadingHTTPServer(("0.0.0.0", PORT), handler) as httpd:
        print("=" * 56)
        print("  Peekaboo Mochi! 多线程局域网服务已启动 (支持 iPad 音频 Range)")
        print(f"  根目录: {ROOT}")
        print(f"  电脑本机访问: http://127.0.0.1:{PORT}/")
        for ip in get_lan_ips():
            print(f"  iPad / 手机局域网访问: http://{ip}:{PORT}/")
        print("  按 Ctrl+C 停止服务")
        print("=" * 56)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n服务已停止。")


if __name__ == "__main__":
    main()
