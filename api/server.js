/**
 * Vercel Node.js Serverless Function — wraps the Vinext Cloudflare Worker handler.
 *
 * Vinext exports `{ fetch(request, env, ctx) }` (Cloudflare Worker format).
 * Vercel Node.js functions receive `(req, res)` (Express-style).
 * This adapter bridges the two.
 */
import handler from "../dist/server/index.js";

export default async function server(req, res) {
  try {
    // ---- Build a Web API Request from the Node.js IncomingMessage ----
    const host = req.headers.host || "localhost";
    const proto = req.headers["x-forwarded-proto"] || "https";
    const url = new URL(req.url, `${proto}://${host}`);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else {
        headers.set(key, String(value));
      }
    }

    let body = null;
    if (req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS") {
      body = await new Promise((resolve, reject) => {
        const chunks = [];
        req.on("data", (c) => chunks.push(c));
        req.on("end", () => resolve(Buffer.concat(chunks)));
        req.on("error", reject);
      });
    }

    const webRequest = new Request(url, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
    });

    // ---- Call the Vinext handler ----
    const env = {}; // no Cloudflare bindings needed
    const ctx = {};

    const webResponse = await handler.fetch(webRequest, env, ctx);

    // ---- Convert Web API Response back to Node.js ServerResponse ----
    res.statusCode = webResponse.status;
    res.statusMessage = webResponse.statusText;

    webResponse.headers.forEach((value, key) => {
      // Skip transfer-encoding — Node handles chunking itself
      if (key.toLowerCase() === "transfer-encoding") return;
      res.setHeader(key, value);
    });

    if (webResponse.body) {
      const reader = webResponse.body.getReader();
      const pump = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              res.end();
              break;
            }
            res.write(value);
          }
        } catch (err) {
          console.error("Stream error:", err);
          if (!res.writableEnded) res.end();
        }
      };
      await pump();
    } else {
      res.end();
    }
  } catch (error) {
    console.error("Vinext adapter error:", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
    }
    if (!res.writableEnded) {
      res.end("Internal Server Error");
    }
  }
}
