"""Preview the course website at http://localhost:8000. Press Ctrl+C to stop."""

import http.server
import sys
import webbrowser
from functools import partial
from pathlib import Path

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
handler = partial(http.server.SimpleHTTPRequestHandler, directory=str(Path(__file__).parent))

try:
    server = http.server.ThreadingHTTPServer(("localhost", PORT), handler)
except OSError:
    sys.exit(f"Port {PORT} is already in use. Try: python3 server.py {PORT + 1}")

print(f"Serving the website at http://localhost:{PORT}")
webbrowser.open(f"http://localhost:{PORT}")
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nStopped.")
