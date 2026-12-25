import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fr from "../messages/fr.json";
import en from "../messages/en.json";

test("language switch updates the document and sharing metadata", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fr$/);
  for (const [locale, messages] of [
    ["fr", fr],
    ["en", en],
  ] as const) {
    if (locale === "en") {
      await page.getByRole("link", { name: fr.Nav.switchLocale }).click();
    }
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page).toHaveTitle(messages.Meta.title);
    await expect(page.locator("h1")).toHaveText(
      [messages.Hero.first, messages.Hero.second, messages.Hero.last].join(" "),
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://www.cyrildegraeve.dev/${locale}`,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `https://www.cyrildegraeve.dev/portfolio-${locale}.jpg`,
    );
    await expect(
      page.locator('meta[name="twitter:description"]'),
    ).toHaveAttribute("content", messages.Meta.description);
    await expect(page.locator("#game [role=status]")).toHaveText(
      messages.Game.yourTurn,
    );
  }
});

for (const width of [390, 1280]) {
  test(`all projects are reachable in both directions at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr#projects");
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator("#projects");
    const prev = section.getByRole("button", { name: fr.Projects.previous });
    const next = section.getByRole("button", { name: fr.Projects.next });
    const title = section.locator("article h3");
    const count = Object.keys(fr.Projects.items).length;
    const titles: string[] = [];
    await expect(
      section.getByRole("heading", { name: fr.Projects.title }),
    ).toBeInViewport();
    await expect(prev).toBeDisabled();
    await expect(next).toHaveCSS("animation-duration", "6s");
    await expect(next.locator("svg")).toHaveCSS("animation-duration", "6s");
    for (let i = 1; i <= count; i++) {
      if (i > 1) await next.click();
      if (i === 2) await expect(next).toHaveCSS("animation-name", "none");
      await expect(
        section.getByText(`${i}/${count}`, { exact: true }),
      ).toBeVisible();
      titles.push(await title.innerText());
    }
    expect(new Set(titles).size).toBe(count);
    await expect(next).toBeDisabled();
    for (const expected of titles.reverse().slice(1)) {
      await prev.click();
      await expect(title).toHaveText(expected);
    }
    await expect(prev).toBeDisabled();
    await expect(next).toHaveCSS("animation-name", "none");
    await expect(next.locator("svg")).toHaveCSS("animation-name", "none");
  });
}

test("the project hint respects reduced motion and visibility", async ({
  page,
}) => {
  await page.goto("/fr#projects");
  const arrow = page.getByRole("button", { name: fr.Projects.next });
  await expect(arrow).toBeInViewport();
  await expect(arrow).toHaveCSS("animation-name", "none");
  await expect(arrow.locator("svg")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(arrow).toHaveCSS("animation-duration", "6s");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(arrow).not.toBeInViewport();
  await expect(arrow).toHaveCSS("animation-name", "none");
  await expect(arrow.locator("svg")).toHaveCSS("animation-name", "none");
});

test("the header follows the visible section, not just the URL fragment", async ({
  page,
}) => {
  await page.goto("/fr");
  const active = page.locator('header a[aria-current="location"]:visible');
  await expect(active).toHaveAttribute("href", "#home");
  await page.locator('#home a[href="#projects"]').click();
  await expect(active).toHaveAttribute("href", "#projects");
  await page.locator("#game").evaluate((section) => section.scrollIntoView());
  await expect(active).toHaveAttribute("href", "#game");
  await page.locator('header a[href="#home"]').click();
  await expect(active).toHaveAttribute("href", "#home");
  await expect(page.locator("h1")).toBeInViewport();
});

test("mobile navigation closes and hidden links stay out of the tab order", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/fr");
  const toggle = page.locator('[aria-controls="mobile-nav"]');
  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#mobile-nav :focus")).toHaveCount(0);
  await toggle.click();
  await page.mouse.click(15, 520);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator('#mobile-nav a[href="#contact"]').click();
  await expect(page.locator("#contact h2")).toBeInViewport();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("mobile contact validates, preserves a failed message and confirms a retry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let success = false;
  await page.route("https://formspree.io/**", (route) =>
    route.fulfill({
      status: success ? 200 : 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { ok: success },
    }),
  );
  await page.goto("/fr#contact");
  const form = page.locator("form");
  const submit = form.getByRole("button");
  const status = form.getByRole("status");
  await expect(submit).toBeDisabled();
  await form.getByRole("checkbox").check();
  await submit.click();
  await expect(form.getByLabel("Nom")).toHaveAccessibleDescription(
    fr.Contact.form.required,
  );
  await form.getByLabel("Nom").fill("Test");
  await form.getByLabel("Email").fill("test@example.org");
  await form.getByLabel("Message").fill("   ");
  await submit.click();
  await expect(form.getByLabel("Message")).toHaveAccessibleDescription(
    fr.Contact.form.required,
  );
  await form.getByLabel("Message").fill("Test");
  await submit.click();
  await expect(status).toContainText(fr.Contact.error);
  await expect(status.getByRole("link")).toHaveAttribute(
    "href",
    "mailto:contact@cyrildegraeve.dev",
  );
  await expect(status).toBeInViewport();
  await expect(form.getByLabel("Message")).toHaveValue("Test");
  success = true;
  await submit.click();
  await expect(status).toHaveText(fr.Contact.success);
  await expect(status).toBeInViewport();
  await expect(form.getByLabel("Message")).toHaveValue("");
  await expect(submit).toBeDisabled();
});

test("the English game and method work with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/en#game");
  const game = page.locator("#game");
  await game.getByRole("button").first().click();
  await expect(game.locator("button:disabled")).toHaveCount(2);
  await expect(game.getByRole("status")).toHaveText(en.Game.yourTurn);
  const steps = page.locator("#soft-skills button");
  await expect(steps).toHaveCount(6);
  const examples = Object.values(en.SoftSkills.items);
  for (const [i, step] of examples.entries()) {
    const trigger = steps.nth(i);
    await expect(trigger).toHaveAccessibleName(`${step.title} ${step.desc}`);
    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(step.example)).toBeVisible();
  }
  await steps.first().press("Space");
  await expect(page.getByText(examples[0].example)).toBeHidden();
  await expect(page.getByText(examples[1].example)).toBeVisible();
});

test("the game cancels pending moves on restart and ends with a win or a draw", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/fr#game");
  const game = page.locator("#game");
  const status = game.getByRole("status");
  const cells = game.getByRole("button", { name: /^Case / });
  const line = game.locator("svg line");
  await expect(cells).toHaveCount(9);
  await cells.first().click();
  await expect(status).toHaveText(fr.Game.myTurn);
  await game.getByRole("button", { name: fr.Game.restart }).click();
  await page.clock.fastForward(600);
  await expect(cells.locator("svg")).toHaveCount(0);
  await expect(status).toHaveText(fr.Game.yourTurn);

  for (const move of [0, 1, 3]) {
    await cells.nth(move).press("Enter");
    await page.clock.fastForward(500);
    if (move === 0) await expect(cells.nth(1)).toBeFocused();
  }
  await expect(status).toHaveText(fr.Game.fail);
  await expect(line).toBeVisible();
  await expect(cells.locator("svg")).toHaveCount(6);
  await expect(game.getByRole("button", { name: fr.Game.reset })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(cells.first()).toBeFocused();
  await expect(line).toHaveCount(0);
  for (const move of [0, 1, 6, 5, 8]) {
    await cells.nth(move).click();
    await page.clock.fastForward(500);
  }
  await expect(status).toHaveText(fr.Game.draw);
  await expect(line).toHaveCount(0);
  await expect(cells.locator("svg")).toHaveCount(9);
  await expect(game.locator("button:disabled")).toHaveCount(9);
});

for (const [locale, messages] of [
  ["fr", fr],
  ["en", en],
] as const) {
  test(`services and featured projects in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const intro = page.locator("#home");
    await expect(
      page.locator("#hard-skills").getByRole("listitem"),
    ).toHaveCount(6);
    const services = page.locator("#hard-skills details");
    for (const [index, text] of Object.values(
      messages.HardSkills.examples,
    ).entries()) {
      await services.nth(index).locator("summary").click();
      await expect(services.locator("p:visible")).toHaveText(text);
    }
    await expect(
      intro.getByRole("link", { name: messages.Hero.cta }),
    ).toHaveAttribute("href", "#contact");
    await intro.getByRole("link", { name: messages.Hero.explore }).click();
    const article = page.locator("#projects article");
    for (const [key, href] of [
      ["lamort", "https://anne-lamort.com/"],
      ["kefir", "https://numerok-paris.fr/"],
      ["bourbon", "https://huguesdebourbon.com/"],
      ["clairios", "https://clairios.com/"],
    ] as const) {
      const project = messages.Projects.items[key];
      await expect(article.getByRole("heading")).toHaveText(project.title);
      await expect(
        article.getByRole("link", { name: messages.Projects.visit }),
      ).toHaveAttribute("href", href);
      for (const alt of project.screens) {
        const image = article.getByAltText(alt);
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            image.evaluate((img: HTMLImageElement) => img.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      await page.getByRole("button", { name: messages.Projects.next }).click();
    }
    await expect(article.getByRole("heading")).toHaveText(
      messages.Projects.items.sajinstudio.title,
    );
  });

  test(`all reviews are readable without interaction in ${locale}`, async ({
    page,
  }) => {
    await page.goto(`/${locale}#testimonials`);
    const reviews = page.locator("#testimonials figure");
    await expect(reviews).toHaveCount(5);
    for (const review of Object.values(messages.Testimonials)) {
      if (typeof review === "string") continue;
      const figure = reviews.filter({ hasText: review.name });
      await expect(figure.locator("blockquote")).toHaveText(review.message);
      await expect(figure.locator("blockquote")).toBeVisible();
      await expect(figure.locator("figcaption")).toContainText(review.role);
    }
  });

  test(`footer profiles and back to top in ${locale}`, async ({ page }) => {
    await page.setViewportSize({
      width: locale === "fr" ? 320 : 1280,
      height: 800,
    });
    await page.goto(`/${locale}#contact`);
    const footer = page.getByRole("contentinfo");
    const links = footer.getByRole("navigation", {
      name: messages.Footer.profiles,
    });
    for (const [name, url] of Object.entries({
      LinkedIn: "https://www.linkedin.com/in/cyril-de-graeve/",
      Malt: "https://www.malt.fr/profile/cyrildegraeve",
      Codeur: "https://www.codeur.com/-cyrilde26l",
      GitHub: "https://github.com/roissi",
      X: "https://x.com/roissi",
    })) {
      await expect(
        links.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", url);
    }
    await expect(footer).toContainText(messages.Meta.footer);
    await footer.getByRole("link", { name: messages.Footer.top }).click();
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page).toHaveURL(/#home$/);
  });
}

test("direct email can be copied and stays available if clipboard access fails", async ({
  page,
}) => {
  const address = "contact@cyrildegraeve.dev";
  await page.addInitScript(() => {
    let text = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          text = value;
        },
        readText: async () => text,
      },
    });
  });
  await page.goto("/fr#contact");
  const contact = page.locator("#contact");
  const mail = contact.getByRole("link", { name: address });
  const copy = contact.getByRole("button", { name: fr.Contact.copy });
  await expect(mail).toHaveAttribute("href", `mailto:${address}`);
  await copy.click();
  await expect(contact.getByText(fr.Contact.copied)).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    address,
  );
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await copy.click();
  await expect(contact.getByText(fr.Contact.copyError)).toBeVisible();
  await expect(mail).toBeVisible();
});

test("the English form submits once and clears only after success", async ({
  page,
}) => {
  const messages: unknown[] = [];
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("https://formspree.io/**", async (route) => {
    messages.push(route.request().postDataJSON());
    await pending;
    await route.fulfill({
      json: { ok: true },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto("/en#contact");
  const form = page.locator("form");
  await form.getByLabel(en.Contact.form.name).fill("Alex");
  await form.getByLabel(en.Contact.form.organisation).fill("Studio");
  await form.getByLabel(en.Contact.form.email).fill("alex@example.org");
  const message = form.getByLabel(en.Contact.form.message);
  await message.fill("  My project  ");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: en.Contact.form.submit }).click();
  try {
    await expect(
      form.getByRole("button", { name: en.Contact.form.sending }),
    ).toBeDisabled();
    await expect(message).not.toBeEditable();
  } finally {
    release();
  }
  await expect(form.getByRole("status")).toHaveText(en.Contact.success);
  expect(messages).toEqual([
    {
      name: "Alex",
      organisation: "Studio",
      email: "alex@example.org",
      message: "My project",
      consent: true,
    },
  ]);
  await expect(message).toHaveValue("");
  await expect(form.getByRole("checkbox")).not.toBeChecked();
});

test("gallery keeps the project selected and restores keyboard focus", async ({
  page,
}) => {
  await page.goto("/fr#projects");
  const { gallery, items } = fr.Projects;
  await page.getByRole("button", { name: fr.Projects.next }).click();
  const project = items.kefir;
  const trigger = page.locator("#projects article button").nth(1);
  await trigger.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: project.title });
  await expect(viewer).toBeVisible();
  await expect(
    viewer.getByRole("button", { name: gallery.close }),
  ).toBeFocused();
  await expect(viewer.getByRole("img")).toHaveAttribute(
    "alt",
    project.screens[1],
  );
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByRole("status")).toContainText(project.screens[2]);
  await viewer.getByRole("button", { name: gallery.next }).click();
  await expect(viewer.getByRole("status")).toContainText(project.screens[0]);
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByRole("status")).toContainText(project.screens[2]);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator("#projects article h3")).toHaveText(project.title);
  await page.getByRole("button", { name: fr.Projects.next }).click();
  await expect(page.locator("#projects article h3")).toHaveText(
    items.bourbon.title,
  );
});

test("mobile gallery opens each preview, swipes and closes", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/en#projects");
    const { gallery, items } = en.Projects;
    const { screens } = items.lamort;
    const viewer = page.getByRole("dialog");
    for (const [i, caption] of screens.entries()) {
      await page.locator("#projects article button").nth(i).tap();
      await expect(viewer.getByRole("img")).toHaveAttribute("alt", caption);
      await viewer.getByRole("button", { name: gallery.close }).tap();
      await expect(viewer).toBeHidden();
    }
    await page.locator("#projects article button").first().tap();
    const photo = viewer.getByRole("img");
    await photo.evaluate((img) => {
      const start = new Touch({
        identifier: 1,
        target: img,
        clientX: 260,
        clientY: 400,
      });
      const end = new Touch({
        identifier: 1,
        target: img,
        clientX: 80,
        clientY: 410,
      });
      img.dispatchEvent(
        new TouchEvent("touchstart", { bubbles: true, touches: [start] }),
      );
      img.dispatchEvent(
        new TouchEvent("touchend", { bubbles: true, changedTouches: [end] }),
      );
    });
    await expect(viewer.getByRole("status")).toContainText(screens[1]);
    await viewer.getByRole("button", { name: gallery.zoom }).tap();
    const screen = viewer.locator("#project-screen");
    await expect
      .poll(() => screen.evaluate((el) => el.scrollWidth))
      .toBeGreaterThan(900);
    await screen.focus();
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => screen.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(0);
    await expect(viewer.getByRole("status")).toContainText(screens[1]);
    await viewer.getByRole("button", { name: gallery.previous }).tap();
    await expect(screen).toHaveAttribute("data-zoomed", "false");
    await page.touchscreen.tap(3, 10);
    await expect(viewer).toBeHidden();
  } finally {
    await page.close();
  }
});

test("accessibility in dark and light mode", async ({ page }) => {
  await page.goto("/fr");
  for (const theme of ["dark", "light"]) {
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        violations.map(({ id, nodes }) => ({
          id,
          elements: nodes.map((node) => node.target),
          reason: nodes[0].failureSummary,
        })),
        theme,
      )
      .toEqual([]);
    if (theme === "dark") {
      await page.getByRole("button", { name: fr.Nav.toggleTheme }).click();
    }
  }
});
