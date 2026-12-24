import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { commits } from "../src/timeline/data.js";
import { detailsFor } from "../src/timeline/details.js";
import { commitPhotos } from "../src/timeline/photos.js";

test("all commits have details, while photos belong only to commits with supplied images", () => {
  assert.deepEqual(Object.keys(commitPhotos).sort(), [
    "42-heilbronn",
    "audi-kreathon",
    "budapest-marathon",
    "cabinetmaking",
    "downtown-kyoto",
    "english-club",
    "evergreen-hostel",
    "gaffenberglauf",
    "heartbeat-ultra",
    "hockenheim-secret",
    "ironman-erkner",
    "ironman-leipzig",
    "ironman-thun",
    "kraichgau-5150",
    "leanspace-hackathon",
    "mapit",
    "national-competition",
    "nature-resort",
    "paincave",
    "peace-house",
    "return-from-japan",
    "rome-marathon",
    "travel-croatia",
    "travel-egypt",
    "travel-france",
    "travel-germany",
    "travel-italy",
    "travel-jordan",
    "travel-morocco-2019",
    "travel-morocco-2024",
    "travel-norway",
    "travel-portugal",
    "travel-slovakia",
    "travel-slovenia",
    "travel-vatican",
    "trollinger-half",
    "trollinger-marathon",
    "vulkan-engine",
    "wanderlustontheroad",
    "workshop-open",
  ]);
  for (const commit of commits) {
    const details = detailsFor(commit);
    assert.ok(Array.isArray(details.facts));
    assert.equal(
      details.photos.length > 0,
      Object.hasOwn(commitPhotos, commit.id),
    );
  }
});

test("hackathon photos stay with their matching events", () => {
  const details = detailsFor(
    commits.find((commit) => commit.id === "audi-kreathon"),
  );
  assert.deepEqual(
    details.photos.map((photo) => photo.src.split("/").at(-1)),
    ["hackathon-presentation-480.webp", "hackathon-logistics-480.webp"],
  );
  assert.match(
    commitPhotos["leanspace-hackathon"].src,
    /hackathon-leanspace-team/,
  );
  assert.equal(commitPhotos["porsche-hackathon"], undefined);
});

test("responsive commit photo variants exist and small AVIFs remain within a compact transfer budget", () => {
  for (const photo of Object.values(commitPhotos).flat()) {
    assert.ok(photo.alt.length > 30);
    assert.ok(photo.width > 0 && photo.height > 0);
    for (const srcset of [photo.srcset, photo.avifSrcset]) {
      const variants = srcset.split(", ").map((value) => value.split(" "));
      assert.ok(variants.length >= 2 && variants.length <= 3);
      assert.equal(variants[0][1], "480w");
      for (const [src, width] of variants) {
        assert.ok(Number.parseInt(width) <= photo.width);
        assert.ok(
          statSync(new URL("../public" + src, import.meta.url)).size <
            1024 * 1024,
        );
      }
    }
    const smallestAVIF = photo.avifSrcset.split(" ")[0];
    assert.ok(
      statSync(new URL("../public" + smallestAVIF, import.meta.url)).size <
        110 * 1024,
    );
  }
});

test("previous portfolio stories map to real commits and preserve distinct project and role chapters", async () => {
  const { stories } = await import("../src/timeline/stories.js");
  for (const [id, sections] of Object.entries(stories)) {
    assert.ok(
      commits.some((commit) => commit.id === id),
      id,
    );
    assert.ok(
      sections.every((section) => section.title && section.points.length > 0),
      id,
    );
  }
  const engine = detailsFor(
    commits.find((commit) => commit.id === "vulkan-engine"),
  );
  assert.match(engine.sections[0].tools, /SDL.*ImGui.*Assimp/);
  assert.match(engine.sections[0].points.join(" "), /roguelite/);
  assert.deepEqual(
    stories["schwarz-it"].map((section) => section.date),
    ["June–November 2024", "December 2024 – June 2025"],
  );
  assert.deepEqual(
    ["porsche-hackathon", "audi-kreathon", "leanspace-hackathon"].flatMap(
      (id) => stories[id].map((section) => section.title),
    ),
    [
      "Porsche Hackathon",
      "Audi RealLabor Kreathon",
      "Leanspace Space Hackathon",
    ],
  );
  for (const title of [
    "Transcendence",
    "HumanGL",
    "Scop",
    "Red Tetris",
    "Hypertube",
  ])
    assert.ok(
      stories["42-heilbronn"].some((section) => section.title === title),
    );
  assert.equal(
    detailsFor(commits.find((commit) => commit.id === "mapit")).sections.length,
    0,
  );
});

test("every race has event, distance and exactly one location fact", () => {
  for (const commit of commits.filter((item) => item.branch === "athlete")) {
    const facts = detailsFor(commit).facts;
    assert.equal(facts.length, 3, commit.id);
    assert.equal(facts[0].label, "Event", commit.id);
    assert.ok(["Distance", "Swim / bike / run"].includes(facts[1].label));
    assert.equal(facts[2].label, "Location", commit.id);
    assert.ok(facts[2].location.label, commit.id);
  }
  assert.equal(
    detailsFor(commits.find((item) => item.id === "hockenheim-secret")).facts[1]
      .value,
    "Not specified",
  );
});

test("travel, schools, hackathons and workplaces have a location", () => {
  const ids = [
    "42-heilbronn",
    "high-school",
    "cabinetmaking",
    "buildingcarpentry",
    "porsche-hackathon",
    "audi-kreathon",
    "leanspace-hackathon",
    "schwarz-it",
    "burjan-butor",
    "nagy-es-tarsai",
    "pal-csaba",
    "english-club",
    "peace-house",
    "downtown-kyoto",
    "nature-resort",
    "evergreen-hostel",
  ];
  for (const commit of commits.filter(
    (item) => item.branch === "travel" || ids.includes(item.id),
  )) {
    assert.equal(
      detailsFor(commit).facts.filter((fact) => fact.label === "Location")
        .length,
      1,
      commit.id,
    );
  }
});
