const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
// A teaser for the hover card; the full biography stays in the opened commit.
export function previewSummary(summary, limit = 160) {
  const text = summary.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const first = [...sentences.segment(text)][0].segment.trim();
  let teaser = first;
  if (teaser.length > limit) {
    teaser = teaser.slice(0, limit - 1);
    const boundary = teaser.lastIndexOf(" ");
    if (boundary > limit / 2) teaser = teaser.slice(0, boundary);
  }
  return teaser.length < text.length
    ? `${teaser.replace(/\.$/, "").trimEnd()}…`
    : teaser;
}
