import assert from "node:assert/strict";
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (name) => readFileSync(path.join(root, name), "utf8");
const ignored = new Set(["node_modules", "dist", ".next", ".wrangler", ".vinext", ".git", "test-results", "playwright-report"]);
function files(dir = root) {
  return readdirSync(dir).flatMap((name) => {
    const absolute = path.join(dir, name);
    const stat = lstatSync(absolute);
    assert.equal(stat.isSymbolicLink(), false, `${absolute} must not link outside this project`);
    if (ignored.has(name)) return [];
    return stat.isDirectory() ? files(absolute) : [absolute];
  });
}

test("Portfolio is an independently installable, portfolio-only project", () => {
  assert.ok(existsSync(path.join(root, "package.json")), "standalone package.json must exist");
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "suhail-standalone-portfolio");
  assert.equal(pkg.version, "0.2.0");
  assert.equal(pkg.private, true);
  assert.equal(pkg.scripts.dev, "vinext dev");
  assert.equal(pkg.scripts.start, "vinext start --hostname 127.0.0.1 --port 3100");
  for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    assert.doesNotMatch(name, /express|multer|drizzle|helmet|supertest|concurrently|sites-vite|zod/);
    assert.doesNotMatch(version, /^(file:|link:|workspace:)|\.\.[/\\]/);
  }
  const lock = JSON.parse(read("package-lock.json"));
  assert.equal(lock.name, pkg.name);
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[""].version, pkg.version);
  const config = read("vite.config.ts");
  assert.match(config, /host: "127\.0\.0\.1"/);
  assert.match(config, /port: 3100/);
  assert.match(config, /strictPort: true/);
  for (const required of ["app/page.tsx", "app/layout.tsx", "app/globals.css", "app/interactive-model.css", "app/components/InteractiveHeroModel.tsx", "public/models/suhailfinal.glb"]) {
    assert.ok(existsSync(path.join(root, required)), required);
  }
  for (const forbidden of ["app/shopwalk", "app/shopwalk-v2", "app/api", "server", "shared", "db", "data", "drizzle", "examples", ".openai", "pnpm-lock.yaml", ".pnpm-store"]) {
    assert.equal(existsSync(path.join(root, forbidden)), false, forbidden);
  }
  for (const absolute of files()) {
    const relative = path.relative(root, absolute).replaceAll("\\", "/");
    assert.doesNotMatch(relative, /(^|\/)\.env|hosting\.json|\.sqlite|(^|\/)shopwalk/i);
    if (!/\.(tsx?|mjs|css|json)$/.test(relative) || relative.startsWith("tests/")) continue;
    const text = readFileSync(absolute, "utf8");
    if (relative !== "package-lock.json") assert.doesNotMatch(text, /shopwalk|Portfolio\(Suhail\)_V2|\.openai|D1Database|d1_databases/i, relative);
    if (!relative.startsWith("app/")) continue;
    for (const match of text.matchAll(/["'](\/(?:identity|models)\/[^"']+)["']/g)) {
      assert.ok(existsSync(path.join(root, "public", match[1])), `${relative}: ${match[1]}`);
    }
    for (const match of text.matchAll(/(?:from\s*|import\s*\(\s*)["'](\.[^"']+)["']/g)) {
      const resolved = path.resolve(path.dirname(absolute), match[1]);
      assert.ok(resolved.startsWith(root), `${relative}: import escapes project`);
      assert.ok(["", ".ts", ".tsx", ".css", "/index.ts", "/index.tsx"].some((ext) => existsSync(resolved + ext)), `${relative}: unresolved ${match[1]}`);
    }
  }
});
