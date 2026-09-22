import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the portfolio and liquid identity hero", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Suhail — Java Full Stack &amp; AI Automation<\/title>/i);
  assert.match(html, /class="liquid-reveal-hero"/);
  assert.match(html, /src="\/identity\/suhail-liquid-base\.png"/);
  assert.match(html, /src="\/identity\/suhail-liquid-chrome\.png"/);
  assert.match(html, /class="bb8-toggle__checkbox"/);
  assert.match(html, /Building at the edge of <em>code<\/em> &amp; intelligence\./);
  assert.match(html, /id="about"/);
  assert.match(html, /id="skills"/);
  assert.match(html, /id="projects"/);
  assert.match(html, /id="leetcode"/);
  assert.match(html, /id="contact"/);
  assert.doesNotMatch(html, /Your site is taking shape|codex-preview/i);
});

test("keeps the interactive hero assets and accessibility fallbacks wired", async () => {
  const [page, css, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    access(new URL("../public/identity/suhail-liquid-base.png", import.meta.url)),
    access(new URL("../public/identity/suhail-liquid-chrome.png", import.meta.url)),
  ]);

  assert.match(page, /function LiquidRevealHero/);
  assert.match(page, /new ResizeObserver/);
  assert.match(page, /new IntersectionObserver/);
  assert.match(page, /prefers-reduced-motion: reduce/);
  assert.match(page, /aria-label="Command palette"/);
  assert.match(page, /paletteInputRef\.current\?\.focus\(\)/);
  assert.doesNotMatch(page, /autoFocus=/);

  assert.match(css, /\.liquid-reveal-hero\s*\{/);
  assert.match(css, /@media\(pointer:coarse\), \(prefers-reduced-motion:reduce\)/);
  assert.match(css, /html\[data-theme="light"\]/);

  const parsedPackage = JSON.parse(packageJson);
  assert.equal(parsedPackage.scripts.dev, "vinext dev");
  assert.equal(parsedPackage.scripts.build, "vinext build");
  assert.equal(parsedPackage.scripts.start, "vinext start --hostname 127.0.0.1 --port 3100");
});
