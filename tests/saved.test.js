import assert from "node:assert/strict";
import { test } from "node:test";
import { createSavedObjects } from "../js/saved.js";

function useStorage(storage) {
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
  });
}

function storageWith(text) {
  let value = text;
  return {
    getItem: () => value,
    setItem: (key, next) => {
      value = next;
    },
  };
}

test("keeps saved objects for the next visit, and removes them again", () => {
  useStorage(storageWith(null));
  createSavedObjects().toggle(544442);
  assert.equal(createSavedObjects().has(544442), true);
  createSavedObjects().toggle(544442);
  assert.equal(createSavedObjects().has(544442), false);
});

for (const text of ["{broken", '{"544442":true}', "null"]) {
  test(`starts empty when storage holds ${text}`, () => {
    useStorage(storageWith(text));
    const saved = createSavedObjects();
    assert.equal(saved.has(544442), false);
    saved.toggle(544442);
    assert.equal(saved.has(544442), true);
  });
}

test("still works during the visit when storage is blocked", () => {
  const blocked = () => {
    throw new Error("Storage is blocked");
  };
  useStorage({ getItem: blocked, setItem: blocked });
  const saved = createSavedObjects();
  saved.toggle(544442);
  assert.equal(saved.has(544442), true);
});
