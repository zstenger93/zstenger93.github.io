export function validateContent(
  {
    branches,
    commits,
    merges,
    stories,
    photos,
    videos = {},
    positions,
    places = {},
    races = {},
  },
  assetExists = () => true,
) {
  const errors = [];
  const unique = (items, label) => {
    const seen = new Set();
    for (const item of items) {
      if (!item.id || seen.has(item.id))
        errors.push(`${label}: missing or duplicate id '${item.id}'`);
      seen.add(item.id);
    }
    return seen;
  };
  const branchIds = unique(branches, "Branch");
  const commitIds = unique(commits, "Commit");
  unique(merges, "Merge");
  for (const commit of commits) {
    if (!branchIds.has(commit.branch))
      errors.push(`${commit.id}: unknown branch '${commit.branch}'`);
    if (!Number.isFinite(commit.x))
      errors.push(`${commit.id}: missing or invalid graph position`);
    if (commit.location) {
      const { latitude, longitude, zoom = 13, label, venue } = commit.location;
      if (
        !Number.isFinite(latitude) ||
        Math.abs(latitude) > 85.05112878 ||
        !Number.isFinite(longitude) ||
        Math.abs(longitude) > 180 ||
        !Number.isInteger(zoom) ||
        zoom < 0 ||
        zoom > 19 ||
        !label ||
        !venue
      )
        errors.push(`${commit.id}: invalid map location`);
    }
    for (const field of ["title", "date", "summary"])
      if (typeof commit[field] !== "string" || !commit[field].trim())
        errors.push(`${commit.id}: missing ${field}`);
    for (const id of [...(commit.merges ?? []), ...(commit.forks ?? [])])
      if (!branchIds.has(id))
        errors.push(`${commit.id}: unknown connected branch '${id}'`);
  }
  for (const branch of branches)
    for (const segment of branch.segments ?? [])
      if (segment.parent && !branchIds.has(segment.parent))
        errors.push(`${branch.id}: unknown parent '${segment.parent}'`);
  for (const merge of merges) {
    if (!branchIds.has(merge.from) || !branchIds.has(merge.to))
      errors.push(`${merge.id}: unknown source or target branch`);
    if (!(merge.x1 < merge.x2))
      errors.push(`${merge.id}: merge must move forward`);
    const target = commits.find(
      (commit) => commit.branch === merge.to && commit.x === merge.x2,
    );
    if (!target?.merges?.includes(merge.from))
      errors.push(`${merge.id}: missing matching merge commit`);
  }
  for (const [label, entries] of [
    ["Story", stories],
    ["Photo", photos],
    ["Video", videos],
    ["Position", positions],
    ["Place", places],
    ["Race", races],
  ])
    for (const id of Object.keys(entries))
      if (!commitIds.has(id)) errors.push(`${label}: orphan entry '${id}'`);
  for (const [id, sections] of Object.entries(stories))
    if (
      !Array.isArray(sections) ||
      sections.some((section) => !section.title || !section.points?.length)
    )
      errors.push(`${id}: invalid story sections`);
  for (const [id, items] of Object.entries(photos)) {
    const seen = new Set();
    for (const photo of [items].flat()) {
      if (seen.has(photo.src))
        errors.push(`${id}: duplicate gallery image '${photo.src}'`);
      seen.add(photo.src);
      if (!photo.alt || !(photo.width > 0) || !(photo.height > 0))
        errors.push(`${id}: missing image description or dimensions`);
      const sources = new Set([photo.src]);
      for (const srcset of [photo.srcset, photo.avifSrcset]) {
        if (!srcset) {
          errors.push(`${id}: missing responsive sources`);
          continue;
        }
        for (const variant of srcset.split(",")) {
          const [src, descriptor] = variant.trim().split(/\s+/);
          if (
            !/^\d+w$/.test(descriptor ?? "") ||
            parseInt(descriptor) > photo.width
          )
            errors.push(`${id}: invalid image width '${variant.trim()}'`);
          sources.add(src);
        }
      }
      for (const src of sources)
        if (
          !src?.startsWith("/images/") ||
          src.includes("..") ||
          !assetExists(src)
        )
          errors.push(`${id}: missing or invalid image '${src}'`);
    }
  }
  for (const [id, items] of Object.entries(videos)) {
    for (const video of items) {
      if (!video.alt || !(video.width > 0) || !(video.height > 0))
        errors.push(`${id}: missing video description or dimensions`);
      if (!video.src?.startsWith("/videos/") || video.src.includes("..") || !assetExists(video.src))
        errors.push(`${id}: missing or invalid video '${video.src}'`);
    }
  }
  return errors;
}
