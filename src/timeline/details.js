import { stories } from "./stories.js";
import { commitPhotos } from "./photos.js";
import { commitVideos } from "./videos.js";
import { placeFor } from "./places.js";
import { races } from "./races.js";

export function detailsFor(commit) {
  const location = placeFor(commit);
  const race = races[commit.id];
  const facts =
    commit.branch === "athlete"
      ? [
          { label: "Event", value: race?.event ?? "Race" },
          {
            label: race?.triathlon ? "Swim / bike / run" : "Distance",
            value: race?.distance ?? "Not specified",
            ...(race?.route ? { route: race.route } : {}),
          },
        ]
      : commit.tag
        ? [{ label: "Chapter", value: commit.tag }]
        : [];
  if (location)
    facts.push({ label: "Location", value: location.label, location });
  return {
    photos: [commitPhotos[commit.id] ?? []].flat(),
    videos: commitVideos[commit.id] ?? [],
    sections: stories[commit.id] ?? [],
    facts,
  };
}
