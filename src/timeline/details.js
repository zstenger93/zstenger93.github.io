import { stories } from "./stories.js";
import { commitPhotos } from "./photos.js";

// Details enrich supplied biography facts without inventing results or project links.
const raceFacts = {
  "ironman-thun": [
    { label: "Event", value: "Full-distance triathlon" },
    { label: "Swim / bike / run", value: "3.8 / 180 / 42.2 km" },
    { label: "Location", value: "Thun, Switzerland" },
  ],
  "ironman-leipzig": [
    { label: "Event", value: "Middle-distance triathlon" },
    { label: "Swim / bike / run", value: "1.9 / 90 / 21.1 km" },
    { label: "Location", value: "Leipzig, Germany" },
  ],
  "heartbeat-ultra": [{ label: "Event", value: "Ultramarathon" }],
};

export function detailsFor(commit) {
  return {
    photos: [commitPhotos[commit.id] ?? []].flat(),
    sections: stories[commit.id] ?? [],
    facts:
      raceFacts[commit.id] ??
      (commit.tag ? [{ label: "Chapter", value: commit.tag }] : []),
  };
}
