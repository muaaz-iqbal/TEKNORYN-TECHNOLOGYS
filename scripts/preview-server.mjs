import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import healthHandler from "../api/health.mjs";
import seoStatusHandler from "../api/seo-status.mjs";
import quotePreviewHandler from "../api/quote-preview.mjs";
import analyticsHandler from "../api/analytics.mjs";
import chatHandler from "../api/chat.mjs";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = resolve(process.cwd(), "out");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".srt": "text/plain; charset=utf-8",
};

const API_ROUTES = {
  "/api/health": healthHandler,
  "/api/health/": healthHandler,
  "/api/seo-status": seoStatusHandler,
  "/api/seo-status/": seoStatusHandler,
  "/api/quote-preview": quotePreviewHandler,
  "/api/quote-preview/": quotePreviewHandler,
  "/api/analytics": analyticsHandler,
  "/api/analytics/": analyticsHandler,
  "/api/chat": chatHandler,
  "/api/chat/": chatHandler,
};

function wrapResponse(res) {
  let code = 200;
  return {
    setHeader(name, value) {
      res.setHeader(name, value);
    },
    status(nextCode) {
      code = nextCode;
      return this;
    },
    json(payload) {
      res.writeHead(code, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(payload));
    },
    end(body = "") {
      res.writeHead(code);
      res.end(body);
    },
  };
}

function resolveStaticPath(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0] || "/");
  const safeRel = normalize(clean).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidate = resolve(ROOT, `.${safeRel}`);
  if (!candidate.startsWith(ROOT)) return null;

  if (existsSync(candidate)) {
    const st = statSync(candidate);
    if (st.isFile()) return candidate;
    if (st.isDirectory()) {
      const idx = join(candidate, "index.html");
      if (existsSync(idx)) return idx;
    }
  }

  const htmlCandidate = `${candidate}.html`;
  if (existsSync(htmlCandidate) && statSync(htmlCandidate).isFile()) {
    return htmlCandidate;
  }

  const dirIdx = join(candidate, "index.html");
  if (existsSync(dirIdx) && statSync(dirIdx).isFile()) {
    return dirIdx;
  }

  return null;
}

const server = createServer(async (req, res) => {
  try {
    const rawUrl = req.url || "/";
    const parsed = new URL(rawUrl, `http://${req.headers.host || "localhost"}`);
    const apiHandler = API_ROUTES[parsed.pathname];

    if (apiHandler) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const rawBody = Buffer.concat(chunks).toString("utf8");
      let body = undefined;
      if (rawBody) {
        try {
          body = JSON.parse(rawBody);
        } catch {
          body = rawBody;
        }
      }
      const query = Object.fromEntries(parsed.searchParams.entries());
      const wrappedReq = Object.assign(req, { body, query });
      await apiHandler(wrappedReq, wrapResponse(res));
      return;
    }

    const filePath = resolveStaticPath(parsed.pathname);
    if (filePath) {
      const ext = extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      const stat = statSync(filePath);
      const range = req.headers.range;
      if (ext === ".mp4" && range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match) {
          const start = match[1] ? Number(match[1]) : 0;
          const end = match[2]
            ? Math.min(stat.size - 1, Number(match[2]))
            : stat.size - 1;
          if (start <= end && start < stat.size) {
            res.writeHead(206, {
              "Content-Range": `bytes ${start}-${end}/${stat.size}`,
              "Accept-Ranges": "bytes",
              "Content-Length": end - start + 1,
              "Content-Type": contentType,
            });
            createReadStream(filePath, { start, end }).pipe(res);
            return;
          }
        }
      }
      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": stat.size,
        "Accept-Ranges": "bytes",
      });
      createReadStream(filePath).pipe(res);
      return;
    }

    const notFound = join(ROOT, "404.html");
    if (existsSync(notFound)) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(readFileSync(notFound));
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal server error");
  }
});

server.listen(PORT, HOST, () => {
  console.log(
    `TEKNORYN preview & hybrid API server listening on http://${HOST}:${PORT}`,
  );
});
