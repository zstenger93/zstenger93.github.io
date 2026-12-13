// Public assets must follow Vite's hosting prefix, including GitHub project Pages.
export function assetURL(path, base = import.meta.env?.BASE_URL ?? "/") {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  return `${base.replace(/\/?$/, "/")}${path.replace(/^\/+/, "")}`;
}
export function assetSrcset(srcset, base) {
  if (!srcset) return srcset;
  return srcset
    .split(",")
    .map((candidate) => {
      const [path, ...descriptor] = candidate.trim().split(/\s+/);
      return [assetURL(path, base), ...descriptor].join(" ");
    })
    .join(", ");
}
