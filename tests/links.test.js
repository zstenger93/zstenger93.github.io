import assert from "node:assert/strict";
import test from "node:test";
import { commitURL, linkedCommit } from "../src/timeline/links.js";

test("commit links preserve the hosting path, other query parameters and the page anchor", () => {
  const href = "https://portfolio.example/subdir/?view=graph#life-graph";
  const linked = commitURL("ironman-thun", href);
  assert.equal(
    linked,
    "https://portfolio.example/subdir/?view=graph&commit=ironman-thun#life-graph",
  );
  assert.equal(linkedCommit(linked).id, "ironman-thun");
  assert.equal(commitURL(null, linked), href);
  assert.equal(commitURL("photography", linked).split("commit=").length, 2);
});
test("unknown and malformed commit ids do not open a made-up entry", () => {
  for (const href of [
    "https://portfolio.example/",
    "https://portfolio.example/?commit=unknown",
    "https://portfolio.example/?commit=%3Cscript%3E",
  ])
    assert.equal(linkedCommit(href), null);
});

test("links to consolidated pause entries resolve to the retained event", () => {
  assert.equal(
    linkedCommit("https://portfolio.example/?commit=cabinetmaking-pause").id,
    "workshop-pause",
  );
  assert.equal(
    linkedCommit("https://portfolio.example/?commit=workshop-germany").id,
    "cabinetmaking-end",
  );
});

test("the old building-carpentry endpoint link opens its cabinetmaking merge", () => {
  assert.equal(
    linkedCommit("https://portfolio.example/?commit=buildingcarpentry-end").id,
    "pal-csaba",
  );
});

test("the former Middle East trip link opens Jordan after the country split", () => {
  assert.equal(
    linkedCommit("https://portfolio.example/?commit=travel-middle-east").id,
    "travel-jordan",
  );
});
