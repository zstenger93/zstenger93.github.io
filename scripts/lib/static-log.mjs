// The timeline as plain HTML, for crawlers and visitors without JavaScript.
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text) => String(text).replace(/[&<>"]/g, (char) => entities[char]);

// The app is a fixed, non-scrolling frame, so the fallback has to undo that.
const style = `html,body{height:auto;overflow:auto}#root{display:none}
.static-log{display:block;max-width:42rem;margin:auto;padding:1.5rem;line-height:1.6}
.static-log h1{white-space:normal}.static-log p{white-space:pre-line}
.static-log a{text-decoration:underline}`;

function entry({ title, date, summary, website, linkLabel = "Visit live site" }) {
  const link = website
    ? `<p><a href="${escape(website)}">${escape(linkLabel)}</a></p>`
    : "";
  return `<li><h2>${escape(title.replaceAll("\n", " "))}</h2><p>${escape(date)}</p><p>${escape(summary)}</p>${link}</li>`;
}

export function staticLog(commits) {
  const items = commits.toSorted((a, b) => b.x - a.x).map(entry).join("\n");
  return `<style>${style}</style>
<main class="static-log">
<h1>Zsolt Stenger — A life in branches</h1>
<p><a href="https://github.com/zstenger93">GitHub</a> · <a href="https://www.linkedin.com/in/zstenger/">LinkedIn</a></p>
<ol reversed>
${items}
</ol>
</main>`;
}
