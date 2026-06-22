import { createHash } from "crypto";
import type { ScanSource } from "@/generated/prisma/enums";

// --- Privacidad (decisión 4): nunca se guarda la IP cruda --------------------

/** Hash SHA-256 de la IP con salt; solo para deduplicar. Irreversible. */
export function hashIp(ip: string): string {
  const salt = process.env.HASH_SALT ?? "";
  return createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

/** Extrae la IP del cliente de las cabeceras de proxy (Vercel: x-forwarded-for). */
export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return headers.get("x-real-ip")?.trim() || "0.0.0.0";
}

// --- Filtro de bots / previewers (decisión 3) --------------------------------

const BOT_PATTERNS = [
  // Crawlers / buscadores
  "bot",
  "crawler",
  "spider",
  "slurp",
  "googlebot",
  "bingbot",
  "yandex",
  "baidu",
  "duckduckbot",
  "applebot",
  "semrush",
  "ahrefs",
  "mj12bot",
  "dotbot",
  "petalbot",
  "bytespider",
  "gptbot",
  "ccbot",
  "claudebot",
  "anthropic",
  "perplexity",
  // Previewers de mensajería / redes
  "facebookexternalhit",
  "facebot",
  "whatsapp",
  "telegrambot",
  "slackbot",
  "slack-imgproxy",
  "discordbot",
  "twitterbot",
  "linkedinbot",
  "pinterest",
  "redditbot",
  "embedly",
  "quora",
  "skypeuripreview",
  "vkshare",
  "preview",
  // Herramientas / clientes HTTP
  "headlesschrome",
  "phantomjs",
  "puppeteer",
  "playwright",
  "python-requests",
  "curl/",
  "wget",
  "go-http-client",
  "axios",
  "okhttp",
  "java/",
  "libwww",
  "scrapy",
  // Monitoreo
  "pingdom",
  "uptimerobot",
  "statuscake",
  "monitis",
  // Antivirus / seguridad
  "avast",
  "kaspersky",
  "mcafee",
  "norton",
  "bitdefender",
  "sophos",
  "forcepoint",
  "proofpoint",
  "barracuda",
  "mimecast",
];

/** true si el user-agent corresponde a un bot/previewer/crawler/antivirus. */
export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return true; // sin UA → tratar como bot
  const lower = ua.toLowerCase();
  return BOT_PATTERNS.some((p) => lower.includes(p));
}

// --- Resumen del user-agent (decisión 4: UA resumido) ------------------------

function detectOs(ua: string): string {
  if (/android/i.test(ua)) return "Android";
  if (/iphone|ipad|ipod|ios/i.test(ua)) return "iOS";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os x|macintosh/i.test(ua)) return "macOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Otro";
}

function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
  if (/chrome\//i.test(ua)) return "Chrome";
  if (/firefox\//i.test(ua)) return "Firefox";
  if (/safari\//i.test(ua)) return "Safari";
  return "Otro";
}

/** Resumen compacto del UA, p.ej. "Chrome · Android". No guarda el UA completo. */
export function summarizeUserAgent(ua: string | null | undefined): string {
  if (!ua) return "desconocido";
  return `${detectBrowser(ua)} · ${detectOs(ua)}`;
}

// --- Normalización de la fuente (decisión 2) ---------------------------------

export function parseScanSource(value: string | null | undefined): ScanSource {
  const v = value?.toLowerCase();
  if (v === "nfc") return "NFC";
  if (v === "qr") return "QR";
  return "UNKNOWN";
}

/** Ventana de deduplicación (decisión 3): ~30 minutos. */
export const DEDUP_WINDOW_MS = 30 * 60 * 1000;
