import vinext from "vinext";
import { defineConfig } from "vite";

export default defineConfig(async () => {
  // Keep local runtime state inside this project; no account or storage bindings.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: { host: "127.0.0.1", port: 3100, strictPort: true },
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: {
          name: "suhail-standalone-portfolio",
          main: "./worker/index.ts",
          compatibility_date: "2026-08-01",
          compatibility_flags: ["nodejs_compat"],
        },
      }),
    ],
  };
});
