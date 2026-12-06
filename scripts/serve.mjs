#!/usr/bin/env node
/**
 * Zero-dependency static server for local preview.
 * Usage: npm run serve  (http://127.0.0.1:4173)
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  res.end(body);
}

const server = createServer((req, res) => {
  let pathname;

  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    return send(res, 400, "Bad request");
  }

  if (pathname.endsWith("/")) {
    pathname += "index.html";
  }

  const filePath = normalize(join(root, pathname));

  if (filePath !== root && !filePath.startsWith(root + sep)) {
    return send(res, 403, "Forbidden");
  }

  try {
    const stat = statSync(filePath);
    if (stat.isDirectory()) {
      res.writeHead(301, {
        Location: pathname + "/",
        "Cache-Control": "no-cache",
      });
      return res.end();
    }
    res.writeHead(200, {
      "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
    });
    createReadStream(filePath).pipe(res);
  } catch {
    send(
      res,
      404,
      "<!doctype html><meta charset=\"utf-8\"><title>404</title>" +
        "<p>Not found. <a href=\"/\">Open the dashboard</a>.</p>",
      "text/html; charset=utf-8"
    );
  }
});

server.listen(port, host, () => {
  console.log(`Meridian Admin running at http://${host}:${port}`);
});
