const express = require("express");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ACCESS_KEY = process.env.SITE_PASSWORD;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!ACCESS_KEY || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error("Set SITE_PASSWORD and SESSION_SECRET (at least 32 characters) in Render → Environment.");
  process.exit(1);
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "8kb" }));

const COOKIE_NAME = "dragon_access";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function signature(payload) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
}
function createSession() {
  const payload = Buffer.from(JSON.stringify({
    expires: Date.now() + MAX_AGE,
    nonce: crypto.randomBytes(16).toString("hex")
  })).toString("base64url");
  return `${payload}.${signature(payload)}`;
}
function isValidSession(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = Buffer.from(signature(parts[0]));
  const received = Buffer.from(parts[1]);
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return false;
  try {
    const data = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return Number(data.expires) > Date.now();
  } catch {
    return false;
  }
}
function readCookie(req) {
  const raw = req.headers.cookie || "";
  const pair = raw.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="));
  return pair ? decodeURIComponent(pair.slice(COOKIE_NAME.length + 1)) : "";
}
function cookieOptions(req) {
  return {
    httpOnly: true,
    secure: req.secure || req.headers["x-forwarded-proto"] === "https",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE
  };
}
function authenticated(req, res, next) {
  if (!isValidSession(readCookie(req))) {
    return res.status(401).json({ ok: false, message: "Phiên đăng nhập không hợp lệ." });
  }
  next();
}

app.post("/api/login", (req, res) => {
  const supplied = String(req.body && req.body.key || "");
  const a = Buffer.from(supplied);
  const b = Buffer.from(ACCESS_KEY);
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!matches) {
    return res.status(401).json({ ok: false, message: "KEY chưa đúng. Vui lòng kiểm tra và thử lại." });
  }

  res.cookie(COOKIE_NAME, createSession(), cookieOptions(req));
  res.json({ ok: true });
});

app.get("/api/me", (req, res) => {
  res.json({ authenticated: isValidSession(readCookie(req)) });
});

app.post("/api/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: req.secure || req.headers["x-forwarded-proto"] === "https",
    sameSite: "lax",
    path: "/"
  });
  res.json({ ok: true });
});

app.use(express.static(path.join(__dirname, "public"), {
  etag: true,
  maxAge: "1h"
}));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`DRAGON TRAVEL listening on ${PORT}`));
