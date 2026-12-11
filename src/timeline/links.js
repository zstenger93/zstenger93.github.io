import { commits } from "./data.js";

// Query links survive refreshes and static hosting without a router or server rewrites.
export function commitURL(id, href) {
  const url = new URL(href);
  if (id) url.searchParams.set("commit", id);
  else url.searchParams.delete("commit");
  return url.href;
}

export function linkedCommit(href) {
  const id = new URL(href).searchParams.get("commit");
  return commits.find((commit) => commit.id === id) ?? null;
}
