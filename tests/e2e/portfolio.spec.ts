import { expect, test } from "@playwright/test";

const assets = [
  "/favicon.svg", "/og.png", "/models/suhailfinal.glb",
  "/identity/suhail-human.jpg", "/identity/suhail-liquid-base.png",
  "/identity/suhail-liquid-chrome.png", "/identity/suhail-anime-aligned-v2.png",
];

test("HTTP serves the portfolio and every local asset, never excluded routes", async ({ request }) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  expect(home.headers()["content-type"]).toMatch(/text\/html/);
  expect(await home.text()).toContain("Suhail — Java Full Stack");
  for (const asset of assets) {
    const response = await request.get(asset);
    expect(response.status(), asset).toBe(200);
    expect((await response.body()).length, asset).toBeGreaterThan(100);
  }
  for (const route of ["/shopwalk", "/shopwalk/owner", "/shopwalk-v2", "/shopwalk-v2/owner", "/api/shopwalk/health", "/examples/d1", "/.env"]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
});

test("desktop hydrates, loads the 3D model, theme and command navigation", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Suhail — Java Full Stack & AI Automation");
  await expect(page.locator(".loader")).toHaveClass(/loader-done/);
  await expect(page.getByAltText("Portrait of Suhail")).toBeVisible();
  await expect(page.locator(".model-viewport")).toHaveClass(/model-viewport--ready/, { timeout: 60_000 });
  expect(await page.locator("img").evaluateAll((images) => images.every((image) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("desktop-hero.png") });

  await page.locator(".bb8-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => localStorage.getItem("portfolio-theme"))).toBe("light");
  await expect(page.locator(".loader")).toHaveClass(/loader-done/);
  await page.locator(".bb8-toggle").click();
  await page.getByRole("button", { name: "Open command palette" }).click();
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await expect(palette).toHaveAttribute("aria-modal", "true");
  await expect(page.getByPlaceholder("Navigate portfolio...")).toBeFocused();
  await palette.getByRole("button", { name: /projects/ }).click();
  await expect(palette).toHaveAttribute("aria-modal", "false");
  await expect(page.locator("#projects")).toBeInViewport();
  await page.locator(".terminal-commands").getByRole("button", { name: "./skills" }).click();
  await expect(page.locator(".terminal-output")).toContainText("Java / Spring Boot / React / MySQL / n8n / AI Agents");
  await page.locator(".hero-model-panel").scrollIntoViewIfNeeded();
  const model = page.locator(".model-viewport");
  await model.focus();
  await page.keyboard.press("ArrowRight");
  const bounds = await model.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) throw new Error("Missing model bounds");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(model).toHaveClass(/is-dragging/);
  await page.mouse.move(bounds.x + bounds.width / 2 + 60, bounds.y + bounds.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(model).not.toHaveClass(/is-dragging/);
  await page.screenshot({ path: testInfo.outputPath("desktop-model.png") });
  expect(errors).toEqual([]);
});

test("mobile reduced-motion keeps the portrait and menu usable", async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce", colorScheme: "dark" });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto("http://127.0.0.1:3100/");
    await expect(page.locator(".loader")).toHaveClass(/loader-done/);
    await expect(page.getByAltText("Portrait of Suhail")).toBeVisible();
    await expect(page.locator(".model-viewport")).toHaveClass(/model-viewport--ready/, { timeout: 60_000 });
    await page.screenshot({ path: testInfo.outputPath("mobile-hero.png") });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await expect(page.locator(".mobile-menu")).toHaveClass(/open/);
    await page.locator(".mobile-menu").getByRole("button", { name: "contact", exact: true }).click();
    await expect(page.locator(".mobile-menu")).not.toHaveClass(/open/);
    await expect(page.locator("#contact")).toBeInViewport();
    await expect(page.getByLabel("01 / Your name")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("mobile-contact.png") });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
