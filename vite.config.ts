// Standalone TanStack Start + Cloudflare build config.
//
// This used to go through @lovable.dev/vite-tanstack-config, a wrapper whose
// real job is running this app inside Lovable's own live-editing sandbox
// (asset proxying, an HMR gate, a dev-server bridge, build diagnostics for
// Lovable's own UI). None of that applies once this is a plain, independent
// deploy. What's below is the small subset of its base config that actually
// matters outside that sandbox: the plugin list, the @ alias, react/query
// dedupe, and the Cloudflare-targeted nitro build -- reverse-engineered from
// its source (`@lovable.dev/vite-tanstack-config`'s dist/index.js) rather
// than guessed, so behavior should be unchanged.
import path from "node:path";
import { defineConfig, loadEnv, mergeConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import viteReact from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

// Load non-VITE_-prefixed env vars (LOVABLE_API_KEY, SUPABASE_SERVICE_ROLE_KEY, …)
// into process.env for SERVER-side code only. Client envDefine stays VITE_-prefixed,
// so none of these leak into the browser bundle.
const serverEnv = {
  ...loadEnv("production", process.cwd(), ""),
  ...loadEnv("development", process.cwd(), ""),
};
Object.assign(process.env, serverEnv);

export default defineConfig(async ({ command, mode }) => {
  const isDevBuild = command === "build" && mode === "development";

  const plugins = [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart(
      mergeConfig(
        {
          importProtection: {
            behavior: "error",
            client: { files: ["**/server/**"], specifiers: ["server-only"] },
          },
        },
        // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
        { server: { entry: "server" } },
      ),
    ),
    viteReact(),
  ];

  if (command === "build") {
    const { nitro } = await import("nitro/vite");
    plugins.push(
      nitro({
        defaultPreset: "cloudflare-module",
        // Pin the Worker name -- without this nitro derives it from the git
        // remote, which changes if the repo is ever renamed again.
        cloudflare: { wrangler: { name: "jaylor" } },
      }),
    );
  }

  return {
    plugins,
    ...(isDevBuild
      ? {
          environments: {
            client: { define: { "process.env.NODE_ENV": JSON.stringify("development") } },
          },
          esbuild: { keepNames: true },
        }
      : {}),
    css: { transformer: "lightningcss" as const },
    resolve: {
      alias: { "@": path.resolve(process.cwd(), "src") },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
      ],
      ignoreOutdatedRequests: true,
    },
    server: { host: "::", port: 8080 },
  };
});
