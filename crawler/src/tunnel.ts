import http from "node:http";
import net from "node:net";
import { once } from "node:events";

// Chromium owns TLS, cookies, compression and HTTP/2. Only connect to IPs already
// checked for this context. Never resolve an untrusted hostname a second time.
export async function startTunnel(allowed: Map<string, string>, signal: AbortSignal) {
  const server = http.createServer((_req, res) => res.writeHead(403).end());
  server.on("connect", (req, socket, head) => {
    const address = allowed.get(req.url ?? "");
    if (!address || signal.aborted) {
      socket.destroy();
      return;
    }
    const upstream = net.connect({ host: address, port: 443, signal });
    socket.on("error", () => upstream.destroy());
    upstream.on("error", () => socket.destroy());
    socket.on("close", () => upstream.destroy());
    upstream.on("close", () => socket.destroy());
    upstream.once("connect", () => {
      socket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      if (head.length) upstream.write(head);
      socket.pipe(upstream).pipe(socket);
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing proxy port");
  signal.addEventListener(
    "abort",
    () => {
      server.close();
      server.closeAllConnections();
    },
    { once: true },
  );
  return "http://127.0.0.1:" + address.port;
}
