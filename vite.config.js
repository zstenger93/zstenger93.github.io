import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
const root = fileURLToPath(new URL(".", import.meta.url));
function detachedHeadFallback() {
  const unknownPage = (req, base) => {
    const path = new URL(req.url, "http://localhost").pathname;
    return (
      req.method === "GET" &&
      req.headers.accept?.includes("text/html") &&
      ![base, `${base}index.html`, `${base}404.html`].includes(path)
    );
  };
  return {
    name: "detached-head-fallback",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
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
export default defineConfig({
  appType: "mpa",
  plugins: [vue(), detachedHeadFallback()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        notFound: resolve(root, "404.html"),
      },
    },
  },
});
