import assert from "node:assert/strict";
import { test } from "node:test";
import { getScale } from "../js/scale.js";

const size = (changes) => ({ height: null, width: null, length: null, ...changes });

test("has no scale without a height", () => {
  assert.equal(getScale(size({ width: 20 })), null);
});

test("compares small objects with a hand and large ones with a person", () => {
  assert.equal(getScale(size({ height: 39 })).reference.height, 18);
  assert.equal(getScale(size({ height: 40 })).reference.height, 170);
  assert.equal(getScale(size({ height: 35, length: 500 })).reference.height, 170);
});

test("uses the length when there is no width", () => {
  assert.equal(getScale(size({ height: 164, length: 343 })).width, 343);
  assert.equal(getScale(size({ height: 164, width: 50, length: 343 })).width, 50);
  assert.equal(getScale(size({ height: 164 })).width, null);
});
