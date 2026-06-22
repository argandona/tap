import { describe, it, expect } from "vitest";
import { loginSchema } from "@/lib/validations/auth";
import { businessSchema } from "@/lib/validations/business";
import { deviceSchema } from "@/lib/validations/device";
import { brandingSchema } from "@/lib/validations/branding";

describe("loginSchema", () => {
  it("acepta email + password válidos", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "x" }).success,
    ).toBe(true);
  });

  it("rechaza email inválido o password vacío", () => {
    expect(loginSchema.safeParse({ email: "no", password: "x" }).success).toBe(
      false,
    );
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success,
    ).toBe(false);
  });
});

describe("businessSchema", () => {
  const base = {
    name: "Café Central",
    planId: "plan_1",
    destinationType: "GOOGLE",
  };

  it("acepta un negocio mínimo válido", () => {
    expect(businessSchema.safeParse(base).success).toBe(true);
  });

  it("transforma URL vacía en undefined", () => {
    const r = businessSchema.safeParse({ ...base, destinationUrl: "" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.destinationUrl).toBeUndefined();
  });

  it("rechaza URL de destino inválida", () => {
    expect(
      businessSchema.safeParse({ ...base, destinationUrl: "no-es-url" })
        .success,
    ).toBe(false);
  });

  it("rechaza color hex inválido y acepta uno válido", () => {
    expect(
      businessSchema.safeParse({ ...base, brandColor: "azul" }).success,
    ).toBe(false);
    expect(
      businessSchema.safeParse({ ...base, brandColor: "#1a73e8" }).success,
    ).toBe(true);
  });

  it("rechaza tipo de destino fuera del enum", () => {
    expect(
      businessSchema.safeParse({ ...base, destinationType: "YELP" }).success,
    ).toBe(false);
  });

  it("exige nombre y plan", () => {
    expect(
      businessSchema.safeParse({ ...base, name: "x" }).success,
    ).toBe(false);
    expect(
      businessSchema.safeParse({ ...base, planId: "" }).success,
    ).toBe(false);
  });
});

describe("deviceSchema", () => {
  it("requiere businessId", () => {
    expect(deviceSchema.safeParse({ businessId: "" }).success).toBe(false);
    expect(deviceSchema.safeParse({ businessId: "biz_1" }).success).toBe(true);
  });

  it("etiqueta vacía → undefined", () => {
    const r = deviceSchema.safeParse({ businessId: "biz_1", label: "" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.label).toBeUndefined();
  });
});

describe("brandingSchema", () => {
  it("acepta todo vacío y normaliza a undefined (→ null en BD)", () => {
    const r = brandingSchema.safeParse({
      logoUrl: "",
      brandColor: "",
      message: "  ",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.logoUrl).toBeUndefined();
      expect(r.data.brandColor).toBeUndefined();
      expect(r.data.message).toBeUndefined();
    }
  });

  it("rechaza logoUrl inválida y color inválido", () => {
    expect(brandingSchema.safeParse({ logoUrl: "x" }).success).toBe(false);
    expect(brandingSchema.safeParse({ brandColor: "#zzz" }).success).toBe(
      false,
    );
  });

  it("rechaza mensaje demasiado largo", () => {
    expect(
      brandingSchema.safeParse({ message: "a".repeat(281) }).success,
    ).toBe(false);
  });
});
