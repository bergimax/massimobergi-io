"""Tiny local SMTP sink for manual end-to-end runs (no TLS, no auth, never Gmail).

    python tests/smtp_sink.py 2525 /tmp/sink.log     # writes each received message to the file
"""
import socketserver
import sys


class Handler(socketserver.StreamRequestHandler):
    def handle(self):
        w = lambda t: self.wfile.write(t.encode() + b"\r\n")  # noqa: E731
        w("220 sink")
        data_mode, buf = False, []
        for raw in self.rfile:
            line = raw.decode(errors="replace").rstrip("\r\n")
            if data_mode:
                if line == ".":
                    with open(self.server.out, "a") as f:
                        f.write("\n".join(buf) + "\n=====\n")
                    data_mode, buf = False, []
                    w("250 queued")
                else:
                    buf.append(line)
                continue
            cmd = line.upper()
            if cmd.startswith(("EHLO", "HELO")):
                w("250 sink")
            elif cmd.startswith("DATA"):
                data_mode = True
                w("354 go")
            elif cmd.startswith("QUIT"):
                w("221 bye")
                return
            else:
                w("250 ok")


if __name__ == "__main__":
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", int(sys.argv[1])), Handler)
    srv.out = sys.argv[2]
    srv.serve_forever()
