#!/usr/bin/env python3
"""
CyberMatch server: serves the app AND relays giac.org pages.

Why: giac.org sends no CORS header, so a browser page cannot read its
directory directly. This server fetches the page on the browser's behalf.
It only relays https://www.giac.org/certified-professional... URLs (no open
proxy), never writes to disk, and is standard library only.

Usage:  python3 server.py [port]
Port:   argument, else the PORT environment variable (set by Render), else 8777.
Health: GET /health answers 200 "ok".
"""
import http.server
import os
import socketserver
import sys
import urllib.parse
import urllib.request

ALLOWED_HOST = "www.giac.org"
ALLOWED_PATH = "/certified-professional"
TIMEOUT_S = 15


def allowed(target):
    """Only https://www.giac.org/certified-professional[/...][?...]"""
    u = urllib.parse.urlsplit(target)
    return (u.scheme == "https" and u.hostname == ALLOWED_HOST and u.port is None
            and not u.username and not u.password
            and (u.path == ALLOWED_PATH or u.path.startswith(ALLOWED_PATH + "/")))


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Never let the browser keep an old app.js / styles.css after an update
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/health":
            return self.send_text(200, "ok")
        if parsed.path == "/giac-proxy":
            return self.relay_giac(urllib.parse.parse_qs(parsed.query).get("url", [""])[0])
        return super().do_GET()

    def send_text(self, code, text):
        body = text.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def relay_giac(self, target):
        if not allowed(target):
            return self.send_text(400, "Only https://www.giac.org/certified-professional pages can be relayed.")
        req = urllib.request.Request(target, headers={"User-Agent": "Mozilla/5.0 (CyberMatch student project)"})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT_S) as resp:
                if not allowed(resp.geturl()):  # a redirect must not leave giac.org
                    return self.send_text(502, "giac.org redirected outside the directory.")
                body = resp.read()
        except Exception as exc:  # network error, timeout, 4xx/5xx (e.g. giac.org refusing this server)
            return self.send_text(502, f"giac.org did not answer this server ({type(exc).__name__}).")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))  # serve the app folder whatever the working directory
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8777"))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    with socketserver.ThreadingTCPServer(("0.0.0.0", port), Handler) as httpd:
        print(f"CyberMatch on http://localhost:{port}  (giac.org relay at /giac-proxy, health at /health)", flush=True)
        httpd.serve_forever()
