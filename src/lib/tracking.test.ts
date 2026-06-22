import { describe, it, expect } from "vitest";
import {
  hashIp,
  getClientIp,
  isBotUserAgent,
  summarizeUserAgent,
  parseScanSource,
  DEDUP_WINDOW_MS,
} from "@/lib/tracking";

const CHROME_ANDROID =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36";
const SAFARI_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1 Version/17.0 Mobile Safari/604.1";

describe("hashIp", () => {
  it("es determinista para la misma IP", () => {
    expect(hashIp("1.2.3.4")).toBe(hashIp("1.2.3.4"));
  });

  it("produce un SHA-256 en hex (64 chars) y nunca la IP cruda", () => {
    const h = hashIp("8.8.8.8");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).not.toContain("8.8.8.8");
  });

  it("IPs distintas producen hashes distintos", () => {
    expect(hashIp("1.1.1.1")).not.toBe(hashIp("2.2.2.2"));
  });
});

describe("getClientIp", () => {
  it("toma la primera IP de x-forwarded-for", () => {
    const h = new Headers({ "x-forwarded-for": "203.0.113.5, 70.41.3.18" });
    expect(getClientIp(h)).toBe("203.0.113.5");
  });

  it("usa x-real-ip si no hay x-forwarded-for", () => {
    const h = new Headers({ "x-real-ip": "198.51.100.7" });
    expect(getClientIp(h)).toBe("198.51.100.7");
  });

  it("cae a 0.0.0.0 sin cabeceras", () => {
    expect(getClientIp(new Headers())).toBe("0.0.0.0");
  });
});

describe("isBotUserAgent (decisión 3)", () => {
  it("detecta previewers de mensajería y crawlers", () => {
    for (const ua of [
      "WhatsApp/2.23.20",
      "facebookexternalhit/1.1",
      "Slackbot-LinkExpanding 1.0",
      "Twitterbot/1.0",
      "Mozilla/5.0 (compatible; Googlebot/2.1)",
      "TelegramBot (like TwitterBot)",
      "curl/8.4.0",
      "python-requests/2.31",
    ]) {
      expect(isBotUserAgent(ua), ua).toBe(true);
    }
  });

  it("trata UA vacío/nulo como bot", () => {
    expect(isBotUserAgent(null)).toBe(true);
    expect(isBotUserAgent(undefined)).toBe(true);
    expect(isBotUserAgent("")).toBe(true);
  });

  it("no marca navegadores reales como bots", () => {
    expect(isBotUserAgent(CHROME_ANDROID)).toBe(false);
    expect(isBotUserAgent(SAFARI_IOS)).toBe(false);
  });
});

describe("summarizeUserAgent (decisión 4)", () => {
  it("resume navegador y SO sin guardar el UA completo", () => {
    expect(summarizeUserAgent(CHROME_ANDROID)).toBe("Chrome · Android");
    expect(summarizeUserAgent(SAFARI_IOS)).toBe("Safari · iOS");
  });

  it("maneja UA ausente", () => {
    expect(summarizeUserAgent(null)).toBe("desconocido");
  });
});

describe("parseScanSource (decisión 2)", () => {
  it("normaliza nfc/qr y desconocido", () => {
    expect(parseScanSource("nfc")).toBe("NFC");
    expect(parseScanSource("QR")).toBe("QR");
    expect(parseScanSource(null)).toBe("UNKNOWN");
    expect(parseScanSource("otra")).toBe("UNKNOWN");
  });
});

describe("DEDUP_WINDOW_MS", () => {
  it("es de ~30 minutos", () => {
    expect(DEDUP_WINDOW_MS).toBe(30 * 60 * 1000);
  });
});
