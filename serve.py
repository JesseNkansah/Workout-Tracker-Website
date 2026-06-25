#!/usr/bin/env python3
import os, http.server, socketserver

port = int(os.environ.get('PORT', 4321))
handler = http.server.SimpleHTTPRequestHandler
with socketserver.TCPServer(("", port), handler) as httpd:
    print(f"Serving on port {port}", flush=True)
    httpd.serve_forever()
