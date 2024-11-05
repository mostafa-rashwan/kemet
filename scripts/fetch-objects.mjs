// Collects highlighted Egyptian objects from The Met's open API and saves
// the fields the site needs to data/objects.json.
//
// Usage: node scripts/fetch-objects.mjs

import { mkdir, writeFile } from "node:fs/promises";

const API = "https://collectionapi.metmuseum.org/public/collection";
const EGYPTIAN_ART = 10;
const PAGE_SIZE = 100;
const PAUSE_MS = 250;
const MAX_ATTEMPTS = 5;
const OUTPUT = new URL("../data/objects.json", import.meta.url);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The API refuses requests now and then, so wait longer after each failure.
async function getJson(url) {
  let problem;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
      problem = `HTTP ${response.status}`;
      if (response.status === 404) break;
    } catch (error) {
      problem = error.message;
    }
    if (attempt < MAX_ATTEMPTS) await wait(1000 * 2 ** attempt);
  }

  throw new Error(`${url} failed: ${problem}`);
}

async function findObjectIds() {
  const ids = new Set();
  let offset = 0;
  let total;

  do {
    const query = new URLSearchParams({
      q: "egypt",
      departmentId: EGYPTIAN_ART,
      isHighlight: true,
      hasImages: true,
      limit: PAGE_SIZE,
      offset,
    });
    const page = await getJson(`${API}/v1.1/search?${query}`);
    if (!page.objectIDs?.length) break;

    page.objectIDs.forEach((id) => ids.add(id));
    total = page.total;
    offset += page.objectIDs.length;
  } while (offset < total);

  return [...ids];
}

// Some text fields contain HTML, for example <em> around species names.
const cleanText = (text) =>
  (text ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// An object can have several "Overall" measurements, in no fixed order: its
// beads, its frame, or the object itself. Only the last kind has no description.
// If that does not leave exactly one, the size is unknown rather than a guess.
function getSize(measurements) {
  const parts = measurements ?? [];
  const whole = parts.filter(
    (part) => part.elementName === "Overall" && !part.elementDescription,
  );
  const candidates = parts.length === 1 ? parts : whole;
  const part = candidates.length === 1 ? candidates[0] : undefined;
  const { Height, Width, Length, Depth } = part?.elementMeasurements ?? {};
  const round = (value) => (value > 0 ? Math.round(value * 10) / 10 : null);

  return {
    height: round(Height),
    width: round(Width),
    length: round(Length),
    depth: round(Depth),
  };
}

function toSiteObject(source) {
  return {
    id: source.objectID,
    title: cleanText(source.title),
    date: cleanText(source.objectDate),
    // Years before the common era are negative.
    startYear: source.objectBeginDate,
    endYear: source.objectEndDate,
    period: cleanText(source.period),
    dynasty: cleanText(source.dynasty),
    reign: cleanText(source.reign),
    material: cleanText(source.medium),
    place: [source.region, source.subregion]
      .map(cleanText)
      .filter(Boolean)
      .join(", "),
    sizeCm: getSize(source.measurements),
    dimensions: cleanText(source.dimensions),
    image: source.primaryImageSmall,
    imageLarge: source.primaryImage,
    credit: cleanText(source.creditLine),
    accession: source.accessionNumber,
    url: source.objectURL,
  };
}

const isUsable = (source) =>
  source.isPublicDomain && source.primaryImageSmall && source.objectDate;

const ids = await findObjectIds();
if (ids.length === 0) throw new Error("The search returned no objects.");
console.log(`Found ${ids.length} objects.`);

const objects = [];
// One request at a time: the API starts to refuse parallel requests.
for (const [index, id] of ids.entries()) {
  const source = await getJson(`${API}/v1/objects/${id}`);
  if (isUsable(source)) objects.push(toSiteObject(source));
  if ((index + 1) % 20 === 0) console.log(`Read ${index + 1}/${ids.length}`);
  await wait(PAUSE_MS);
}

objects.sort((a, b) => a.startYear - b.startYear || a.id - b.id);

await mkdir(new URL(".", OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(objects, null, 2)}\n`);
console.log(`Saved ${objects.length} objects to data/objects.json.`);
