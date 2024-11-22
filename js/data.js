async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} failed to load: ${response.status}`);
  return response.json();
}

/**
 * Loads the objects saved by scripts/fetch-objects.mjs. The images saved by
 * scripts/save-images.py replace the museum's copies, because they load faster.
 */
export async function loadObjects() {
  const [objects, localIds] = await Promise.all([
    loadJson("data/objects.json"),
    loadJson("data/local-images.json"),
  ]);
  const hasLocalImage = new Set(localIds);

  return objects.map((object) =>
    hasLocalImage.has(object.id)
      ? { ...object, image: `images/objects/${object.id}.webp` }
      : object,
  );
}
