import { placeCoordinates } from "../maps/places.js";
// Use only the detail supported by the biography or an identified event venue.
// Country-only records deliberately avoid guessing a school, workshop or office address.
const ajka = { label: "Ajka, Hungary" };
const matrix = { label: "In the Matrix", virtual: true };
export const commitPlaces = {
  "hello-world": ajka,
  "athlete-start": { label: "Heilbronn, Germany" },
  "still-becoming": { label: "Heilbronn, Germany" },
  "japan-photography": { label: "Japan" },
  "learn-the-craft": ajka,
  "workshop-open": ajka,
  buildingcarpentry: ajka,
  "national-competition": { label: "Budapest, Hungary" },
  cabinetmaking: ajka,
  "high-school": ajka,
  "cnc-start": ajka,
  "cnc-stash": ajka,
  "high-school-graduation": ajka,
  "school-life": ajka,
  "burjan-butor": ajka,
  "nagy-es-tarsai": ajka,
  "pal-csaba": ajka,
  photography: ajka,
  "workshop-pause": ajka,
  "own-workshop": ajka,
  "cabinetmaking-end": ajka,
  "peace-house": {
    label: "Osaka · Kobe · Nara · Mount Ikoma · Himeji · Kamikawa, Japan",
    stops: [
      "Osaka, Japan",
      "Kobe, Japan",
      "Nara, Japan",
      "Mount Ikoma, Japan",
      "Himeji, Japan",
      "Kamikawa, Hyōgo, Japan",
    ],
  },
  "downtown-kyoto": {
    label: "Kyoto · Daimonjiyama, Japan",
    stops: ["Kyoto, Japan", "Daimonjiyama, Japan"],
  },
  "nature-resort": {
    label: "Shimohatanokawa · Matsuyama · Imabari, Japan",
    stops: ["Shimohatanokawa, Japan", "Matsuyama, Japan", "Imabari, Japan"],
  },
  "english-club": {
    label: "Hinasecho Hinase · 迫門の曙 · Kashira Island, Japan",
    stops: [
      "Hinasecho Hinase, Japan",
      "迫門の曙, Japan",
      "Kashira Island, Japan",
    ],
  },
  "evergreen-hostel": {
    label:
      "Hiroshima · Kure · Itsukushima · Iwakuni · Rabbit Island · Kitakyushu · Fukuoka · Sakurai Futamigaura · Nagasaki, Japan",
    stops: [
      "Hiroshima, Japan",
      "Kure, Japan",
      "Itsukushima, Japan",
      "Iwakuni, Japan",
      "Rabbit Island (Ōkunoshima), Japan",
      "Kitakyushu, Japan",
      "Fukuoka, Japan",
      "Sakurai Futamigaura, Japan",
      "Nagasaki, Japan",
    ],
  },
  "japan-work-complete": {
    label: "Hiroshima → Tokyo, Japan",
    query: "Tokyo, Japan",
  },
  "living-in-tokyo": {
    label: "Tokyo · Mount Fuji, Japan",
    stops: ["Tokyo, Japan", "Mount Fuji, Japan"],
  },
  japan: { label: "Tokyo, Japan" },
  "return-from-japan": ajka,
  germany: {
    label:
      "Heilbronn · Stuttgart · Cologne · Berlin · Schloss Lichtenstein · Heidelberg · Karlsruhe · Frankfurt, Germany",
    stops: [
      "Heilbronn, Germany",
      "Stuttgart, Germany",
      "Cologne, Germany",
      "Berlin, Germany",
      "Schloss Lichtenstein, Germany",
      "Heidelberg, Germany",
      "Karlsruhe, Germany",
      "Frankfurt, Germany",
    ],
  },
  "42-heilbronn": { label: "Heilbronn, Germany" },
  "porsche-hackathon": { label: "Stuttgart, Germany" },
  "audi-kreathon": {
    label: "Audi Böllinger Höfe · Heilbronn, Germany",
    source:
      "https://chn.tum.de/fileadmin/chn.tum.de/Download_Center/tum-campus-heilbronn-press-mindshift-magazine-seventh-edition-german.pdf",
  },
  "leanspace-hackathon": {
    label: "Messe Bremen · Bremen, Germany",
    source: "https://leanspace.io/event/space-hackathon-23/",
  },
  "schwarz-it": { label: "Weinsberg, Germany" },
  "disenginerate-start": matrix,
  "vulkan-engine": matrix,
  "disenginerate-macos-build": matrix,
  "disenginerate-windows-build": matrix,
  "disenginerate-first-ui": matrix,
  "disenginerate-model-types": matrix,
  "disenginerate-setup-script": matrix,
  "disenginerate-complex-demos": matrix,
  wanderlustontheroad: matrix,
  paincave: matrix,
  mapit: matrix,
  "vulkan-from-scratch": matrix,
  phock: matrix,
  "portfolio-website": matrix,
  "first-travels": {
    label: "Nei Pori · Skiathos · Mount Olympus, Greece",
    stops: ["Nei Pori, Greece", "Skiathos, Greece", "Mount Olympus, Greece"],
  },
  "travel-spain": { label: "Barcelona, Spain" },
  "travel-austria": { label: "Vienna, Austria" },
  "travel-germany": { label: "Würzburg, Germany" },
  "travel-italy": { label: "Lake Garda, Italy" },
  "travel-croatia": {
    label: "Split · Trogir, Croatia",
    stops: ["Split, Croatia", "Trogir, Croatia"],
  },
  "travel-slovenia": { label: "Triglav, Slovenia" },
  "travel-norway": {
    label: "Preikestolen · Stavanger, Norway",
    stops: ["Preikestolen, Norway", "Stavanger, Norway"],
  },
  "travel-morocco-2019": {
    label: "Sahara · Essaouira · Marrakesh, Morocco",
    stops: ["Essaouira, Morocco", "Marrakesh, Morocco"],
    mapCaption: "2 cities · Sahara region",
    query: "Morocco",
    regional: true,
  },
  "travel-slovakia": { label: "Bratislava, Slovakia" },
  "travel-jordan": {
    label: "Amman · Petra · Wadi Rum · Aqaba · Dead Sea, Jordan",
    stops: [
      "Amman, Jordan",
      "Petra, Jordan",
      "Wadi Rum, Jordan",
      "Aqaba, Jordan",
      "Dead Sea, Jordan",
    ],
  },
  "travel-israel": { label: "Eilat, Israel" },
  "travel-egypt": {
    label:
      "Cairo · Luxor · Abu Simbel · Nuweiba · Dahab · Hurghada · Aswan, Egypt",
    stops: [
      "Cairo, Egypt",
      "Luxor, Egypt",
      "Abu Simbel, Egypt",
      "Nuweiba, Egypt",
      "Dahab, Egypt",
      "Hurghada, Egypt",
      "Aswan, Egypt",
    ],
  },
  "travel-morocco-2024": {
    label: "Tangier · Asilah, Morocco",
    stops: ["Tangier, Morocco", "Asilah, Morocco"],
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
  if (place?.stops) {
    const points = place.stops.map((label) => ({
      ...placeCoordinates[label],
      label,
    }));
    return { ...points[0], ...place, points };
  }
  if (!place || place.virtual || Number.isFinite(place.latitude)) return place;
  return { ...placeCoordinates[place.query ?? place.label], ...place };
}
