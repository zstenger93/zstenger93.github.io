import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { staticLog } from "./scripts/lib/static-log.mjs";
import { commits } from "./src/timeline/data.js";
const root = fileURLToPath(new URL(".", import.meta.url));
function detachedHeadFallback() {
  const redirectCard = (req, res, base) => {
    const url = new URL(req.url, "http://localhost");
    if (req.method !== "GET" || url.pathname !== `${base}card`) return false;
    res.writeHead(308, { Location: `${base}card/${url.search}` });
    res.end();
    return true;
  };
  const unknownPage = (req, base) => {
    const path = new URL(req.url, "http://localhost").pathname;
    return (
      req.method === "GET" &&
      req.headers.accept?.includes("text/html") &&
      ![base, `${base}index.html`, `${base}404.html`, `${base}card/`, `${base}card/index.html`].includes(path)
    );
  };
  return {
    name: "detached-head-fallback",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (redirectCard(req, res, server.config.base)) return;
        if (!unknownPage(req, server.config.base)) return next();
        try {
          const html = await server.transformIndexHtml(
            "/404.html",
            await readFile(resolve(root, "404.html"), "utf8"),
          );
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (redirectCard(req, res, server.config.base)) return;
        if (!unknownPage(req, server.config.base)) return next();
        try {
          const html = await readFile(
            resolve(root, server.config.build.outDir, "404.html"),
            "utf8",
          );
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
function staticLogFallback() {
  return {
    name: "static-log-fallback",
    transformIndexHtml(html, { filename }) {
      if (filename !== resolve(root, "index.html")) return;
      return [{ tag: "noscript", children: staticLog(commits), injectTo: "body" }];
    },
  };
}
export default defineConfig({
  appType: "mpa",
  plugins: [vue(), staticLogFallback(), detachedHeadFallback()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        notFound: resolve(root, "404.html"),
        card: resolve(root, "card/index.html"),
      },
    },
  },
});
