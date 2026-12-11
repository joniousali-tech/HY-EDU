
import "dotenv/config";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || "0.0.0.0";

const LANGSEARCH_API_KEY = String(process.env.LANGSEARCH_API_KEY || "").trim();
const LANGSEARCH_AUTH_SCHEME = process.env.LANGSEARCH_AUTH_SCHEME || "Bearer";
const LANGSEARCH_API_URL =
  process.env.LANGSEARCH_API_URL || "https://api.langsearch.com/v1/web-search";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const DIST_DIR = path.join(__dirname, "dist");

const RESOURCES_FILE = path.join(DATA_DIR, "resources.json");
const PENDING_FILE = path.join(DATA_DIR, "pending.json");

const MAX_BODY_SIZE = 100 * 1024 * 1024;
const SESSION_DURATION = 12 * 60 * 60 * 1000;

const sessions = new Map();
const discoveryRequests = new Map();
const DISCOVERY_WINDOW_MS = 10 * 60 * 1000;
const DISCOVERY_LIMIT = 12;

const SOURCES = [
  { id: "chap", name: "کتاب‌های درسی رسمی", url: "https://chap.sch.ir" },
  { id: "hamyar", name: "همیار", url: "https://hamyar.me" },
  { id: "paadars", name: "پادرس", url: "https://paadars.com" },
  { id: "magerta", name: "ماگرتا", url: "https://magerta.ir" },
  { id: "gama", name: "گاما", url: "https://gama.ir" },
  { id: "alaa", name: "آلاء", url: "https://alaatv.com" }
];

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.ALLOWED_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean)
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf", ".doc", ".docx", ".ppt", ".pptx",
  ".jpg", ".jpeg", ".png", ".webp",
  ".mp4", ".webm", ".mp3"
]);

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function ensureJsonFile(file, initialValue) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(initialValue, null, 2), "utf8");
  }
}

ensureJsonFile(RESOURCES_FILE, []);
ensureJsonFile(PENDING_FILE, []);

function readJson(file, fallback = []) {
  try {
    const value = JSON.parse(fs.readFileSync(file, "utf8"));
    return value;
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function send(res, status, data, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  res.end(JSON.stringify(data));
}

function ok(res, data = {}, headers = {}) {
  send(res, 200, { success: true, ...data }, headers);
}

function fail(res, status, message) {
  send(res, status, { success: false, message });
}

function setCors(req, res) {
  const origin = req.headers.origin;

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", chunk => {
      size += chunk.length;

      if (size > MAX_BODY_SIZE) {
        reject(new Error("حجم درخواست بیش از حد مجاز است."));
        req.destroy();
        return;
      }

      chunks.push(chunk);
    });

    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJsonBody(req) {
  const body = await readBody(req);

  if (!body.length) return {};

  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw new Error("فرمت اطلاعات ارسالی معتبر نیست.");
  }
}

function getCookies(req) {
  const result = {};
  const raw = req.headers.cookie || "";

  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;

    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();

    try {
      result[key] = decodeURIComponent(value);
    } catch {
      result[key] = value;
    }
  }

  return result;
}

function getSession(req) {
  const token = getCookies(req).hyedu_session;
  if (!token) return null;

  const session = sessions.get(token);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }

  return session;
}

function requireAdmin(req, res) {
  if (!getSession(req)) {
    fail(res, 401, "برای انجام این کار باید وارد حساب مدیر شوید.");
    return false;
  }

  return true;
}

function safeEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function normalizeText(value) {
  return String(value ?? "").trim();
}

function makeId() {
  return crypto.randomUUID();
}

function validUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getResources() {
  const data = readJson(RESOURCES_FILE, []);
  return Array.isArray(data) ? data : [];
}

function getPending() {
  const data = readJson(PENDING_FILE, []);
  return Array.isArray(data) ? data : [];
}

function saveResources(data) {
  writeJson(RESOURCES_FILE, data);
}

function savePending(data) {
  writeJson(PENDING_FILE, data);
}

function parseMultipart(buffer, contentType) {
  const match = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);

  if (!match) {
    throw new Error("مرز فرم آپلود پیدا نشد.");
  }

  const boundary = Buffer.from("--" + (match[1] || match[2]));
  const fields = {};
  let file = null;
  let position = 0;

  while (true) {
    const start = buffer.indexOf(boundary, position);
    if (start === -1) break;

    let partStart = start + boundary.length;

    if (buffer.subarray(partStart, partStart + 2).toString() === "--") {
      break;
    }

    if (buffer.subarray(partStart, partStart + 2).toString() === "\r\n") {
      partStart += 2;
    }

    const headerEnd = buffer.indexOf("\r\n\r\n", partStart);
    if (headerEnd === -1) break;

    const headers = buffer.subarray(partStart, headerEnd).toString("utf8");
    const nextBoundary = buffer.indexOf(boundary, headerEnd + 4);
    if (nextBoundary === -1) break;

    let contentEnd = nextBoundary - 2;
    if (contentEnd < headerEnd + 4) contentEnd = headerEnd + 4;

    const content = buffer.subarray(headerEnd + 4, contentEnd);
    const nameMatch = headers.match(/name="([^"]+)"/i);
    const filenameMatch = headers.match(/filename="([^"]*)"/i);
    const typeMatch = headers.match(/Content-Type:\s*([^\r\n]+)/i);

    if (nameMatch) {
      const fieldName = nameMatch[1];

      if (filenameMatch && filenameMatch[1]) {
        file = {
          originalName: path.basename(filenameMatch[1]),
          contentType: typeMatch
            ? typeMatch[1].trim()
            : "application/octet-stream",
          buffer: Buffer.from(content)
        };
      } else {
        fields[fieldName] = content.toString("utf8");
      }
    }

    position = nextBoundary;
  }

  return { fields, file };
}

function safeFileName(name) {
  const extension = path.extname(name).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("نوع فایل انتخاب‌شده مجاز نیست.");
  }

  return crypto.randomUUID() + extension;
}

function findSource(sourceId) {
  return SOURCES.find(item => item.id === sourceId);
}

async function handleUpload(req, res) {
  if (!requireAdmin(req, res)) return;

  const contentType = req.headers["content-type"] || "";

  if (!contentType.includes("multipart/form-data")) {
    return fail(res, 400, "فرمت آپلود باید multipart/form-data باشد.");
  }

  const body = await readBody(req);
  const { fields, file } = parseMultipart(body, contentType);

  const title = normalizeText(fields.title);
  const grade = normalizeText(fields.grade);
  const subject = normalizeText(fields.subject);
  const category = normalizeText(fields.category || fields.type);
  const track = normalizeText(fields.track);
  const source = normalizeText(fields.source);
  const description = normalizeText(fields.description);
  const chapter = normalizeText(fields.chapter);
  const externalUrl = normalizeText(fields.url);

  if (!title || !grade || !subject || !category) {
    return fail(res, 400, "عنوان، پایه، درس و دسته‌بندی الزامی هستند.");
  }

  if (source && !findSource(source)) {
    return fail(res, 400, "منبع انتخاب‌شده معتبر نیست.");
  }

  let fileUrl = "";
  let originalFileName = "";

  if (file && file.buffer.length) {
    if (normalizeText(fields.hostingPermission) !== "yes") {
      return fail(res, 403, "برای میزبانی فایل، تأیید مجوز انتشار الزامی است.");
    }

    const filename = safeFileName(file.originalName);
    const destination = path.join(UPLOAD_DIR, filename);

    fs.writeFileSync(destination, file.buffer);
    fileUrl = "/uploads/" + filename;
    originalFileName = file.originalName;
  }

  if (!fileUrl && !validUrl(externalUrl)) {
    return fail(res, 400, "لینک منبع معتبر نیست یا فایلی آپلود نشده است.");
  }

  const finalUrl = fileUrl || externalUrl;
  const resources = getResources();

  const duplicate = resources.some(item => item.url === finalUrl) ||
    getPending().some(item => item.url === finalUrl);

  if (duplicate) {
    if (fileUrl) {
      const filename = path.basename(fileUrl);
      const filePath = path.join(UPLOAD_DIR, filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    return fail(res, 409, "این لینک قبلاً ثبت شده است.");
  }

  const resource = {
    id: makeId(),
    title,
    grade,
    subject,
    category,
    type: category,
    track,
    source,
    description,
    chapter,
    url: finalUrl,
    fileUrl,
    fileName: originalFileName,
    originalFileName,
    createdAt: new Date().toISOString(),
    hostingPermissionConfirmed: Boolean(fileUrl),
    hostingMode: fileUrl ? "hosted-authorized" : "external-link",
    approved: true
  };

  resources.unshift(resource);
  saveResources(resources);

  return ok(res, {
    message: "منبع با موفقیت ثبت شد.",
    resource
  });
}

async function langSearch(query) {
  if (!LANGSEARCH_API_KEY) {
    throw new Error("کلید LangSearch در فایل .env تنظیم نشده است.");
  }

  const response = await fetch(LANGSEARCH_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
     "Authorization": LANGSEARCH_AUTH_SCHEME + " " + LANGSEARCH_API_KEY,
    },
    body: JSON.stringify({
      query,
      freshness: "noLimit",
      summary: true,
      count: 10
    }),
    signal: AbortSignal.timeout(30000)
  });

  const raw = await response.text();

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("پاسخ سرویس جست‌وجو قابل خواندن نیست.");
  }

  if (!response.ok) {
    throw new Error(
      `خطای LangSearch: HTTP ${response.status} - ${
        data.message || data.error || "خطای سرویس جست‌وجو"
      }`
    );
  }

  const results =
    data?.data?.webPages?.value ||
    data?.webPages?.value ||
    data?.results ||
    [];

  return results.map(item => ({
    title: item.name || item.title || "",
    url: item.url || "",
    description: item.snippet || item.summary || "",
    source: item.displayUrl || item.siteName || ""
  })).filter(item => item.url && validUrl(item.url));
}

async function searchAndQueue(query, grade = "", subject = "", track = "", category = "") {
  const results = await langSearch(query);
  const pending = getPending();

  const existingUrls = new Set([
    ...getResources().map(item => item.url),
    ...pending.map(item => item.url)
  ]);

  const added = [];

  for (const result of results) {
    if (existingUrls.has(result.url)) continue;

    const item = {
      id: makeId(),
      title: result.title || "منبع آموزشی",
      url: result.url,
      description: result.description,
      source: result.source,
      grade,
      subject,
      track,
      category: category || "links",
      type: category || "links",
      createdAt: new Date().toISOString(),
      approved: false
    };

    pending.unshift(item);
    added.push(item);
    existingUrls.add(result.url);
  }

  savePending(pending);

  return {
    found: results.length,
    added: added.length,
    items: added
  };
}

function categoryLabel(category) {
  const labels = {
    books: "کتاب درسی و کمک‌آموزشی", notes: "جزوه آموزشی PDF", videos: "فیلم آموزشی",
    questions: "نمونه سؤال", answers: "پاسخ‌نامه تشریحی و پاسخ تمرین",
    lessons: "درس‌نامه و خلاصه درس", tests: "آزمون تستی", exams: "امتحان نوبت اول و دوم",
    finals: "امتحان نهایی", konkur: "دفترچه سؤالات کنکور و پاسخ‌نامه",
    links: "منابع تکمیلی"
  };
  return labels[category] || "منبع آموزشی";
}

function allowDiscovery(ip) {
  const now = Date.now();
  const recent = (discoveryRequests.get(ip) || []).filter(time => now - time < DISCOVERY_WINDOW_MS);
  if (recent.length >= DISCOVERY_LIMIT) {
    discoveryRequests.set(ip, recent);
    return false;
  }
  recent.push(now);
  discoveryRequests.set(ip, recent);
  return true;
}

function buildDiscoveryQuery(params) {
  const grade = normalizeText(params.get("grade"));
  const track = normalizeText(params.get("track"));
  const subject = normalizeText(params.get("subject"));
  const category = normalizeText(params.get("category"));
  const extra = normalizeText(params.get("q")).slice(0, 120);
  const parts = ["منابع آموزشی ایران", grade, track, subject, categoryLabel(category), extra, "دانلود فایل یا صفحه منبع"];
  return parts.filter(Boolean).join(" ");
}

function getFileExtension(urlValue) {
  try {
    const pathname = new URL(urlValue).pathname;
    const extension = path.extname(pathname).replace(/^\./, "").toLowerCase();
    return ["pdf", "doc", "docx", "ppt", "pptx", "mp4", "mp3"].includes(extension) ? extension : "";
  } catch { return ""; }
}

function filterResources(resources, params) {
  const grade = normalizeText(params.get("grade"));
  const subject = normalizeText(params.get("subject"));
  const track = normalizeText(params.get("track"));
  const type = normalizeText(params.get("type") || params.get("category"));
  const source = normalizeText(params.get("source"));

  return resources.filter(item => {
    if (grade && item.grade !== grade) return false;
    if (subject && item.subject !== subject) return false;
    if (track && item.track && item.track !== track) return false;

    if (
      type &&
      item.category !== type &&
      item.type !== type
    ) return false;

    if (source && source !== "all" && item.source !== source) return false;

    return item.approved !== false;
  });
}

function getMimeType(filename) {
  const extension = path.extname(filename).toLowerCase();

  const types = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg"
  };

  return types[extension] || "application/octet-stream";
}

async function route(req, res) {
  setCors(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === "GET" && pathname.startsWith("/uploads/")) {
    const filename = path.basename(pathname);
    const filePath = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      return res.end("File not found");
    }

    res.writeHead(200, {
      "Content-Type": getMimeType(filename),
      "X-Content-Type-Options": "nosniff"
    });

    return fs.createReadStream(filePath).pipe(res);
  }

  if (req.method === "GET" && pathname === "/api/health") {
    return ok(res, {
      status: "online",
      version: "5.0.0",
      langSearchConfigured: Boolean(LANGSEARCH_API_KEY),
      time: new Date().toISOString()
    });
  }

  if (req.method === "GET" && pathname === "/api/sources") {
    return ok(res, { sources: SOURCES });
  }

  if (req.method === "GET" && pathname === "/api/discover") {
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
    if (!allowDiscovery(ip)) {
      return fail(res, 429, "تعداد جست‌وجوها زیاد است؛ چند دقیقه دیگر دوباره تلاش کن.");
    }

    const query = buildDiscoveryQuery(url.searchParams);
    try {
      const results = await langSearch(query);
      const known = new Set(getResources().map(item => item.url));
      const items = results
        .filter(item => !known.has(item.url))
        .slice(0, 10)
        .map(item => ({
          title: item.title,
          url: item.url,
          description: item.description,
          source: item.source || new URL(item.url).hostname,
          fileType: getFileExtension(item.url),
          hostingMode: "external-link"
        }));
      return ok(res, { query, items, count: items.length, mode: "hybrid" });
    } catch (error) {
      return fail(res, 503, error.message || "سرویس جست‌وجو در دسترس نیست.");
    }
  }

  if (req.method === "POST" && pathname === "/api/admin/login") {
    const body = await readJsonBody(req);

    if (!ADMIN_PASSWORD) {
      return fail(res, 503, "رمز مدیر در فایل .env تنظیم نشده است.");
    }

    const username = normalizeText(body.username);
    const password = String(body.password || "");

    if (
      !safeEqual(username, ADMIN_USERNAME) ||
      !safeEqual(password, ADMIN_PASSWORD)
    ) {
      return fail(res, 401, "نام کاربری یا رمز عبور اشتباه است.");
    }

    const token = crypto.randomBytes(32).toString("hex");

    sessions.set(token, {
      username,
      expiresAt: Date.now() + SESSION_DURATION
    });

    return ok(res, {
      authenticated: true,
      username
    }, {
      "Set-Cookie":
        `hyedu_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION / 1000}`
    });
  }

  if (req.method === "GET" && pathname === "/api/admin/session") {
    const session = getSession(req);

    return ok(res, {
      authenticated: Boolean(session),
      username: session?.username || null
    });
  }

  if (req.method === "POST" && pathname === "/api/admin/logout") {
    const token = getCookies(req).hyedu_session;
    if (token) sessions.delete(token);

    return ok(res, {
      authenticated: false
    }, {
      "Set-Cookie":
        "hyedu_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
    });
  }

  if (req.method === "POST" && pathname === "/api/resources") {
    return handleUpload(req, res);
  }

  if (req.method === "GET" && pathname === "/api/resources") {
    const resources = filterResources(getResources(), url.searchParams);
    return ok(res, { resources });
  }

  if (req.method === "DELETE" && pathname.startsWith("/api/resources/")) {
    if (!requireAdmin(req, res)) return;

    const id = pathname.split("/").pop();
    const resources = getResources();
    const item = resources.find(resource => resource.id === id);

    if (!item) {
      return fail(res, 404, "منبع موردنظر پیدا نشد.");
    }

    const updated = resources.filter(resource => resource.id !== id);
    saveResources(updated);

    if (item.fileUrl && item.fileUrl.startsWith("/uploads/")) {
      const filename = path.basename(item.fileUrl);
      const filePath = path.join(UPLOAD_DIR, filename);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    return ok(res, { message: "منبع حذف شد." });
  }

  if (req.method === "GET" && pathname === "/api/admin/pending") {
    if (!requireAdmin(req, res)) return;
    return ok(res, { pending: getPending() });
  }

  if (
    req.method === "POST" &&
    pathname.startsWith("/api/admin/pending/") &&
    pathname.endsWith("/approve")
  ) {
    if (!requireAdmin(req, res)) return;

    const id = pathname.split("/")[4];
    const pending = getPending();
    const index = pending.findIndex(item => item.id === id);

    if (index === -1) {
      return fail(res, 404, "منبع در صف تأیید پیدا نشد.");
    }

    const [item] = pending.splice(index, 1);
    item.approved = true;

    const resources = getResources();
    resources.unshift(item);

    saveResources(resources);
    savePending(pending);

    return ok(res, { resource: item });
  }

  if (
    req.method === "DELETE" &&
    pathname.startsWith("/api/admin/pending/")
  ) {
    if (!requireAdmin(req, res)) return;

    const id = pathname.split("/").pop();
    const pending = getPending();
    const updated = pending.filter(item => item.id !== id);

    savePending(updated);
    return ok(res, { message: "منبع از صف حذف شد." });
  }

  if (req.method === "POST" && pathname === "/api/search") {
    if (!requireAdmin(req, res)) return;

    const body = await readJsonBody(req);
    const query = normalizeText(body.query);

    if (!query) {
      return fail(res, 400, "عبارت جست‌وجو را وارد کنید.");
    }

    const result = await searchAndQueue(
      query,
      normalizeText(body.grade),
      normalizeText(body.subject),
      normalizeText(body.track),
      normalizeText(body.category)
    );

    return ok(res, result);
  }

  if (req.method === "GET" && pathname === "/api/auto-search/status") {
    return ok(res, {
      enabled: Boolean(LANGSEARCH_API_KEY),
      scheduled: false,
      intervalHours: 24,
      message: LANGSEARCH_API_KEY
        ? "جست‌وجوی دستی آماده است؛ زمان‌بندی خودکار هنوز فعال نشده است."
        : "کلید جست‌وجو در فایل .env تنظیم نشده است."
    });
  }

  if (req.method === "POST" && pathname === "/api/auto-search/run") {
    if (!requireAdmin(req, res)) return;

    const body = await readJsonBody(req);
    const query = normalizeText(
      body.query || "منابع آموزشی درسی پایه‌های هفتم تا دوازدهم ایران"
    );

    const result = await searchAndQueue(
      query,
      normalizeText(body.grade),
      normalizeText(body.subject),
      normalizeText(body.track),
      normalizeText(body.category)
    );

    return ok(res, result);
  }

  if ((req.method === "GET" || req.method === "HEAD") && !pathname.startsWith("/api/")) {
    const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    let filePath = path.resolve(DIST_DIR, requested);
    if (!filePath.startsWith(path.resolve(DIST_DIR) + path.sep) && filePath !== path.join(path.resolve(DIST_DIR), "index.html")) {
      return fail(res, 403, "دسترسی غیرمجاز است.");
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      filePath = path.join(DIST_DIR, "index.html");
    }
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2" }[ext] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": mime, "X-Content-Type-Options": "nosniff" });
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(filePath).pipe(res);
    }
  }

  return fail(res, 404, "مسیر موردنظر پیدا نشد.");
}

const server = http.createServer((req, res) => {
  route(req, res).catch(error => {
    console.error("Server error:", error);

    if (!res.headersSent) {
      fail(res, 500, error.message || "خطای داخلی سرور");
    } else {
      res.destroy();
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log("--------------------------------");
  console.log("HY EDU Backend v5.0.0");
  console.log(`Address: http://${HOST}:${PORT}`);
  console.log(`LangSearch: ${LANGSEARCH_API_KEY ? "configured" : "not configured"}`);
  console.log("Auto schedule: not enabled");
  console.log("--------------------------------");
});
