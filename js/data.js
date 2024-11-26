/** Loads the objects saved by scripts/fetch-objects.mjs. */
export async function loadObjects() {
  const response = await fetch("data/objects.json");
  if (!response.ok) throw new Error(`Objects failed to load: ${response.status}`);
  return response.json();
}
