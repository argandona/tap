import { describe, it, expect } from "vitest";
import {
  destinationCta,
  destinationLabel,
  buildGoogleReviewUrl,
  DESTINATION_TYPES,
} from "@/lib/destinations";

describe("destino genérico (decisión 7)", () => {
  it("la CTA se adapta al tipo de destino", () => {
    expect(destinationCta("GOOGLE")).toMatch(/Google/i);
    expect(destinationCta("INSTAGRAM")).toMatch(/Instagram/i);
    expect(destinationCta("TRIPADVISOR")).toMatch(/Tripadvisor/i);
    expect(destinationCta("OTHER")).toBeTruthy();
  });

  it("todos los tipos tienen etiqueta y CTA", () => {
    for (const t of DESTINATION_TYPES) {
      expect(destinationLabel(t)).toBeTruthy();
      expect(destinationCta(t)).toBeTruthy();
    }
  });
});

describe("buildGoogleReviewUrl (modo asistido, decisión 8)", () => {
  it("construye el link de writereview con el placeId", () => {
    expect(buildGoogleReviewUrl("ChIJabc123")).toBe(
      "https://search.google.com/local/writereview?placeid=ChIJabc123",
    );
  });

  it("escapa el placeId", () => {
    expect(buildGoogleReviewUrl("a b/c")).toContain("a%20b%2Fc");
  });
});
