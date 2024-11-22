import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  DEFAULT_FILTERS,
  centuryLabel,
  centuryOf,
  filterObjects,
  formatFilters,
  materialGroup,
  parseFilters,
  periodGroup,
  sortObjects,
} from "../js/collection.js";

const createObject = (changes) => ({
  id: 1,
  title: "Statue",
  startYear: -1400,
  endYear: -1301,
  period: "New Kingdom",
  dynasty: "Dynasty 18",
  reign: "",
  material: "Granite, paint",
  place: "Upper Egypt, Thebes",
  sizeCm: { height: 100, width: null, length: null, depth: null },
  ...changes,
});

const filter = (objects, changes) =>
  filterObjects(objects, { ...DEFAULT_FILTERS, ...changes });

test("groups an object by its first material", () => {
  assert.equal(materialGroup(createObject({ material: "Wood, ebony, ivory" })), "Wood");
  assert.equal(materialGroup(createObject({ material: "Limestone, ink" })), "Stone");
  assert.equal(materialGroup(createObject({ material: "Bronze; gold leaf" })), "Metal");
  assert.equal(materialGroup(createObject({ material: "Feathers" })), "Other");
});

test("groups detailed period names", () => {
  const group = (period) => periodGroup(createObject({ period }));
  assert.equal(group("New Kingdom, Amarna Period"), "New Kingdom");
  assert.equal(group("early Ptolemaic Period"), "Ptolemaic Period");
  assert.equal(group("Late Period–Ptolemaic Period"), "Late Period");
});

test("puts both ends of a century in the same bar", () => {
  const century = (year) => centuryOf(createObject({ startYear: year, endYear: year }));
  assert.equal(century(-1400), -14);
  assert.equal(century(-1301), -14);
  assert.equal(century(-1300), -13);
  assert.equal(century(50), 0);
});

test("names centuries before and after the common era", () => {
  assert.equal(centuryLabel(-14), "1400–1301 BCE");
  assert.equal(centuryLabel(-1), "100–1 BCE");
  assert.equal(centuryLabel(0), "1–99 CE");
  assert.equal(centuryLabel(1), "100–199 CE");
});

test("search needs every word and ignores case and accents", () => {
  const objects = [createObject({ title: "Lion Cub" }), createObject({ title: "Rélief" })];
  assert.equal(filter(objects, { q: "  THEBES lion " }).length, 1);
  assert.equal(filter(objects, { q: "relief" }).length, 1);
  assert.equal(filter(objects, { q: "lion relief" }).length, 0);
  assert.equal(filter(objects, { q: "" }).length, 2);
});

test("combines filters, including the century numbered zero", () => {
  const objects = [
    createObject({}),
    createObject({ material: "Gold" }),
    createObject({ startYear: 20, endYear: 40 }),
  ];
  assert.equal(filter(objects, { material: "Stone", century: "-14" }).length, 1);
  assert.equal(filter(objects, { century: "0" }).length, 1);
});

test("sorts by height with unknown heights last in both directions", () => {
  const objects = [null, 5, 50].map((height, id) =>
    createObject({ id, sizeCm: { height } }),
  );
  const order = (sort) => sortObjects(objects, sort).map(({ id }) => id);
  assert.deepEqual(order("tallest"), [2, 1, 0]);
  assert.deepEqual(order("smallest"), [1, 2, 0]);
});

test("sorting does not change the original list", () => {
  const objects = [createObject({ title: "B" }), createObject({ title: "A" })];
  sortObjects(objects, "title");
  assert.equal(objects[0].title, "B");
});

test("filters survive a round trip through the address", () => {
  const filters = {
    q: "lion & cub",
    period: "New Kingdom",
    material: "Stone",
    century: "-14",
    sort: "tallest",
  };
  assert.deepEqual(parseFilters(`?${formatFilters(filters)}`), filters);
  assert.equal(formatFilters(DEFAULT_FILTERS), "");
});

test("ignores unknown values in the address", () => {
  assert.deepEqual(
    parseFilters("?period=Bronze+Age&material=x&century=abc&sort=constructor"),
    DEFAULT_FILTERS,
  );
});

test("every saved object has the data the site needs", async () => {
  const file = new URL("../data/objects.json", import.meta.url);
  const objects = JSON.parse(await readFile(file, "utf8"));

  assert.equal(new Set(objects.map(({ id }) => id)).size, objects.length);
  for (const object of objects) {
    assert.ok(object.title && object.date && object.image, `object ${object.id}`);
    assert.ok(object.startYear <= object.endYear, `years of ${object.id}`);
    assert.notEqual(periodGroup(object), "Other", `period of ${object.id}`);
    assert.notEqual(materialGroup(object), "Other", `material of ${object.id}`);
  }
});

test("every image listed as local exists and belongs to an object", async () => {
  const root = new URL("../", import.meta.url);
  const read = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));
  const objectIds = new Set((await read("data/objects.json")).map(({ id }) => id));

  for (const id of await read("data/local-images.json")) {
    assert.ok(objectIds.has(id), `object ${id}`);
    await access(new URL(`images/objects/${id}.webp`, root));
  }
});
