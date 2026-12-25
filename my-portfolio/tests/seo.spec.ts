import { expect, test } from "@playwright/test";
import fr from "../messages/fr.json";
import en from "../messages/en.json";

const origin = "https://www.cyrildegraeve.dev";
const paths = {
  fr: [
    "/fr",
    "/fr/creation-site-internet",
    "/fr/refonte-site-internet",
    "/fr/realisations",
  ],
  en: ["/en", "/en/website-design", "/en/website-redesign", "/en/work"],
};

test.use({ javaScriptEnabled: false });

test("the sitemap contains only the eight canonical pages", async ({
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const xml = await (await request.get("/sitemap.xml")).text();
  const entries = Array.from(
    xml.matchAll(/<loc>(.*?)<\/loc>/g),
    (match) => match[1],
  );
  expect(entries.sort()).toEqual(
    Object.values(paths)
      .flat()
      .map((path) => origin + path)
      .sort(),
  );
  for (const path of ["/en/refonte-site-internet", "/fr/work", "/fr/inconnu"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

for (const [locale, messages] of [
  ["fr", fr],
  ["en", en],
] as const) {
  test(`all ${locale} pages are linked and indexable without JavaScript`, async ({
    page,
  }) => {
    const other = locale === "fr" ? "en" : "fr";
    const [home, ...details] = paths[locale];
    for (const [index, path] of paths[locale].entries()) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        `${origin}/portfolio-${locale}.jpg`,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "index, follow",
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        origin + path,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        origin + path,
      );
      for (const lang of ["fr", "en"] as const) {
        await expect(page.locator(`link[hreflang="${lang}"]`)).toHaveAttribute(
          "href",
          origin + paths[lang][index],
        );
      }
      await expect(
        page.locator(`header a[hreflang="${other}"]`),
      ).toHaveAttribute("href", paths[other][index]);
      const data = await page
        .locator('script[type="application/ld+json"]')
        .textContent();
      const graph = JSON.parse(data!)["@graph"];
      const document = graph.find(
        (item: { url: string }) => item.url === origin + path,
      );
      expect(document.name).toBe(await page.title());
      expect(document.author["@id"]).toBe(origin + "/#person");
      if (path === home) {
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          messages.Meta.description,
        );
        const provider = graph.find(
          (item: { "@id": string }) =>
            item["@id"] === document.mainEntity["@id"],
        );
        const names = [
          messages.Pages.create.heading,
          messages.Pages.redesign.heading,
          messages.Meta.applications,
        ];
        expect(provider.makesOffer).toHaveLength(names.length);
        for (const [i, name] of names.entries()) {
          expect(provider.makesOffer[i]).toMatchObject({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name,
              provider: document.mainEntity,
              url: origin + (i === 2 ? home + "#projects" : details[i]),
            },
          });
        }
        await expect(
          page.locator(`#projects a[href="${details[2]}"]`),
        ).toBeVisible();
        for (const [service, href] of [
          ["showcase", details[0]],
          ["redesign", details[1]],
        ] as const) {
          const link = page.locator(`#hard-skills a[href="${href}"]`);
          await expect(link).toHaveCount(1);
          await expect(link).toBeHidden();
          await page
            .locator("#hard-skills summary", {
              hasText: messages.HardSkills.services[service],
            })
            .click();
          await expect(link).toBeVisible();
        }
      } else if (path === details[2]) {
        await expect(page.locator("h1")).toHaveText(
          messages.Pages.work.heading,
        );
        const ids = await page
          .locator("article")
          .evaluateAll((items) => items.map((item) => item.id));
        expect(ids.sort()).toEqual(Object.keys(messages.Projects.items).sort());
        expect(document.mainEntity.itemListElement).toHaveLength(ids.length);
        for (const [id, project] of Object.entries(messages.Projects.items)) {
          await expect(page.locator(`article#${id} h2`)).toHaveText(
            project.title,
          );
          await expect(page.locator(`article#${id}`)).toContainText(
            project.result,
          );
        }
      } else {
        expect(document.mainEntity["@type"]).toBe("Service");
        await expect(page.locator("h1")).toHaveText(document.mainEntity.name);
        await expect(
          page.locator(`main a[href^="${details[2]}#"]`),
        ).toHaveCount(2);
      }
    }
  });
}
