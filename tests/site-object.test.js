import assert from "node:assert/strict";
import { test } from "node:test";
import { getSize, toSiteObject } from "../scripts/site-object.mjs";

const part = (elementDescription, elementMeasurements) => ({
  elementName: "Overall",
  elementDescription,
  elementMeasurements,
});
const NO_SIZE = { height: null, width: null, length: null, depth: null };

test("uses the measurement without a description, whatever the order", () => {
  // Based on museum object 547904.
  const withTenon = part("with tenon", { Height: 20 });
  const figure = part(null, { Height: 16.8, Width: 9.6, Depth: 6.7 });
  const expected = { height: 16.8, width: 9.6, length: null, depth: 6.7 };
  assert.deepEqual(getSize([withTenon, figure]), expected);
  assert.deepEqual(getSize([figure, withTenon]), expected);
});

test("gives no size when only parts were measured", () => {
  // Based on museum object 544228, a scarab on a 43 cm cord.
  const scarab = part("scarab", { Height: 2.5, Length: 3.85 });
  const cord = part("cord plus beads", { Length: 43 });
  assert.deepEqual(getSize([scarab, cord]), NO_SIZE);
});

test("gives no size when two measurements could be the whole object", () => {
  // Based on museum object 545146.
  const chain = part(null, { Length: 77.5 });
  const scarab = part(null, { Height: 2.8, Length: 6.6 });
  assert.deepEqual(getSize([chain, scarab]), NO_SIZE);
});

test("accepts an only measurement even with a description, and rounds it", () => {
  assert.equal(getSize([part("framed", { Height: 42.545 })]).height, 42.5);
  assert.deepEqual(getSize(null), NO_SIZE);
});

test("removes HTML and writes dates before the common era one way", () => {
  const date = (objectDate) => toSiteObject({ objectDate }).date;
  assert.equal(date("ca. 1944 B.C."), "ca. 1944 BCE");
  assert.equal(date("332–30 BCE"), "332–30 BCE");
  assert.equal(
    toSiteObject({ medium: "Wood (<em>Ficus sycomorus</em>?)" }).material,
    "Wood (Ficus sycomorus?)",
  );
});
