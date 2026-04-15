import { Router } from "express";

const router = Router();

const ALLOWED_ORIGINS = [
  "vidsrc.me",
  "vidsrc.to",
  "vidsrcme.su",
  "vidsrc.net",
  "vidsrc.xyz",
  "vidsrc.in",
];

function isAllowedUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return ALLOWED_ORIGINS.some((host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

router.get("/proxy", async (req, res) => {
  const url = req.query["url"] as string | undefined;

  if (!url) {
    res.status(400).json({ error: "missing_url", message: "url query parameter is required" });
    return;
  }

  if (!isAllowedUrl(url)) {
    res.status(403).json({ error: "forbidden", message: "Only vidsrc URLs are allowed" });
    return;
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    const contentType = response.headers.get("content-type") ?? "text/html";
    const body = await response.text();

    res.setHeader("Content-Type", contentType);
    res.setHeader("X-Frame-Options", "ALLOWALL");
    res.removeHeader("X-Frame-Options");
    res.setHeader("Content-Security-Policy", "");
    res.setHeader("Access-Control-Allow-Origin", "*");

    res.status(response.status).send(body);
  } catch (err) {
    req.log.error({ err }, "proxy fetch error");
    res.status(500).json({ error: "proxy_failed", message: "Failed to proxy the video URL" });
  }
});

export default router;
