import { placeCoordinates } from "../maps/places.js";
// Use only the detail supported by the biography or an identified event venue.
// Country-only records deliberately avoid guessing a school, workshop or office address.
const hungary = { label: "Hungary" };
const germany = { label: "Germany" };
export const commitPlaces = {
  "learn-the-craft": hungary,
  "workshop-open": hungary,
  buildingcarpentry: hungary,
  "national-competition": hungary,
  cabinetmaking: hungary,
  "high-school": hungary,
  "cnc-start": hungary,
  "cnc-stash": hungary,
  "high-school-graduation": hungary,
  "school-life": hungary,
  "burjan-butor": hungary,
  "nagy-es-tarsai": hungary,
  "pal-csaba": hungary,
  "workshop-pause": hungary,
  "own-workshop": hungary,
  "cabinetmaking-end": hungary,
  "peace-house": { label: "Osaka, Japan" },
  "downtown-kyoto": { label: "Kyoto, Japan" },
  "nature-resort": { label: "Kumakogen, Japan" },
  "english-club": { label: "Japan" },
  "evergreen-hostel": { label: "Hiroshima, Japan" },
  "japan-work-complete": {
    label: "Hiroshima → Tokyo, Japan",
    query: "Tokyo, Japan",
  },
  "living-in-tokyo": { label: "Tokyo, Japan" },
  japan: { label: "Japan" },
  "return-from-japan": hungary,
  germany,
  "42-heilbronn": { label: "Heilbronn, Germany" },
  "porsche-hackathon": germany,
  "audi-kreathon": {
    label: "Audi Böllinger Höfe · Heilbronn, Germany",
    source:
      "https://chn.tum.de/fileadmin/chn.tum.de/Download_Center/tum-campus-heilbronn-press-mindshift-magazine-seventh-edition-german.pdf",
  },
  "leanspace-hackathon": {
    label: "Messe Bremen · Bremen, Germany",
    source: "https://leanspace.io/event/space-hackathon-23/",
  },
  "schwarz-it": germany,
  "travel-middle-east": {
    label: "Jordan · Israel · Egypt",
    query: "Middle East",
  },
  "travel-portugal": {
    label: "Lisbon · Nazaré · Porto, Portugal",
    query: "Portugal",
  },
  "travel-france": { label: "Paris, France" },
  "travel-hungary-2025": { label: "Danube, Hungary" },
  "travel-france-2026": { label: "Strasbourg, France" },
  "trollinger-marathon": { label: "Heilbronn, Germany" },
  "trollinger-half": { label: "Heilbronn, Germany" },
  "metzinger-half": { label: "Metzingen, Germany" },
  "ironman-erkner": { label: "Erkner, Germany" },
  "budapest-marathon": { label: "Budapest, Hungary" },
  "hockenheim-secret": { label: "Hockenheimring, Germany" },
  "rome-marathon": { label: "Rome, Italy" },
  "kraichgau-5150": {
    label: "Ubstadt-Weiher / Bad Schönborn, Germany",
    query: "Bad Schönborn, Germany",
  },
  "ironman-leipzig": { label: "Leipzig, Germany" },
  "ebm-papst-half": { label: "Niedernhall, Germany" },
  gaffenberglauf: { label: "Gaffenberg · Heilbronn, Germany" },
  "heartbeat-ultra": { label: "Sportpark Johannisau · Fulda, Germany" },
};

export function placeFor(commit) {
  const place =
    commit.location ??
    commitPlaces[commit.id] ??
    (commit.branch === "travel"
      ? { label: commit.title.replaceAll("\n", " ") }
      : null);
  if (!place || Number.isFinite(place.latitude)) return place;
  return { ...placeCoordinates[place.query ?? place.label], ...place };
}
