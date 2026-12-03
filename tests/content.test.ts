import { describe, expect, it } from "vitest";
import { fallbackContent } from "@/content/fallback";
import { normalizeSettings, getActivePromotion } from "@/lib/content/settings";
import { mapNews } from "@/lib/content/mappers";
import { formatDateEs } from "@/lib/utils";

describe("normalizeSettings", () => {
  it("usa el respaldo cuando no hay filas", () => {
    const settings = normalizeSettings([]);
    expect(settings.contact.email).toBe("admision@ventura.edu.pe");
    expect(settings.admission.year).toBe(2027);
  });

  it("combina valores parciales con el respaldo", () => {
    const settings = normalizeSettings([
      { key: "contact", value: { email: "nuevo@ventura.edu.pe" } },
    ]);
    expect(settings.contact.email).toBe("nuevo@ventura.edu.pe");
    expect(settings.contact.phoneDisplay).toBe(fallbackContent.settings.contact.phoneDisplay);
  });
});

describe("promoción vigente", () => {
  it("no muestra promociones sin confirmar", () => {
    expect(getActivePromotion(fallbackContent.settings)).toBeNull();
  });

  it("muestra una promoción confirmada y vigente", () => {
    const settings = structuredClone(fallbackContent.settings);
    const promo = settings.admission.promotions[0];
    promo.confirmed = true;
    promo.expiresAt = "2099-12-31";
    settings.admission.activePromotionId = promo.id;
    expect(getActivePromotion(settings)?.id).toBe(promo.id);
  });

  it("oculta una promoción vencida", () => {
    const settings = structuredClone(fallbackContent.settings);
    const promo = settings.admission.promotions[0];
    promo.confirmed = true;
    promo.expiresAt = "2020-01-01";
    settings.admission.activePromotionId = promo.id;
    expect(getActivePromotion(settings)).toBeNull();
  });
});

describe("mapNews", () => {
  it("convierte snake_case a camelCase", () => {
    const news = mapNews({
      id: "1",
      slug: "hola",
      title: "Hola",
      excerpt: "Resumen",
      body_md: "Cuerpo",
      cover_image: null,
      category: "Eventos",
      published: true,
      sort_order: 2,
      published_at: null,
      created_at: "2027-01-01T00:00:00Z",
    });
    expect(news.bodyMd).toBe("Cuerpo");
    expect(news.sortOrder).toBe(2);
    expect(news.coverImage).toBeNull();
  });
});
describe("fechas", () => {
  it("no adelanta ni atrasa un día las fechas sin hora", () => {
    const formatted = formatDateEs("2027-03-01");
    expect(formatted).toContain("01");
    expect(formatted).toContain("marzo");
    expect(formatted).toContain("2027");
  });
});
