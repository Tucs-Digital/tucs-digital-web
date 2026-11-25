import { createServer } from "node:http";

// Contrato S3 mínimo para el smoke de producto. No verifica SigV4 ni representa Cloudflare real.
const port = 3281;
const objects = new Map();
createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/ready") return response.writeHead(200).end();
  if (!/^\/tucs-media-qa\/tucs-cms\/v1\/services\/[a-z0-9-]+\/[a-f0-9-]{36}\.webp$/.test(request.url ?? "") ||
      !/^AWS4-HMAC-SHA256 Credential=fixture\//.test(request.headers.authorization ?? "")) {
    return response.writeHead(403).end();
  }
  if (request.method === "PUT") {
    if (request.headers["if-none-match"] !== "*" || request.headers["content-type"] !== "image/webp") return response.writeHead(400).end();
    // R2 requires Content-Length on single-object PUTs; chunked transfer isn't accepted.
    const declared = request.headers["content-length"];
    if (!/^[1-9]\d*$/.test(declared ?? "") || request.headers["transfer-encoding"]) return response.writeHead(411).end();
    if (Number(declared) > 2 * 1024 * 1024) return response.writeHead(413).end();
    if (objects.has(request.url)) return response.writeHead(412).end();
    const chunks = [];
    let length = 0;
    try {
      for await (const chunk of request) {
        length += chunk.length;
        if (length > 2 * 1024 * 1024) return response.writeHead(413).end();
        chunks.push(chunk);
      }
    } catch { return response.writeHead(400).end(); }
    if (length !== Number(declared)) return response.writeHead(400).end();
    const data = Buffer.concat(chunks);
    if (data.toString("ascii", 8, 12) !== "WEBP") return response.writeHead(415).end();
    objects.set(request.url, data);
    return response.writeHead(200, { ETag: '"fixture"' }).end();
  }
  const data = objects.get(request.url);
  if (request.method !== "GET" || !data) return response.writeHead(404).end();
  return response.writeHead(200, { "Content-Type": "image/webp", "Content-Length": data.length }).end(data);
}).listen(port, "127.0.0.1");
