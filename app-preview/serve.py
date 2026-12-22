"""Dev server for the app preview with no-cache headers (so UI edits show on reload)."""
import functools
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=HERE)
    ThreadingHTTPServer(("0.0.0.0", 8000), handler).serve_forever()
