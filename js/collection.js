// Pure functions for grouping, filtering and sorting objects. Nothing here
// touches the page, so all of it can be tested in Node.

const PERIODS = [
  ["Predynastic and Early Dynastic", /^(predynastic|early dynastic)/i],
  ["Old Kingdom", /^old kingdom/i],
  ["Middle Kingdom", /^middle kingdom/i],
  ["New Kingdom", /^new kingdom/i],
  ["Third Intermediate Period", /^third intermediate/i],
  ["Late Period", /^late period/i],
  ["Ptolemaic Period", /^(early )?ptolemaic/i],
  ["Roman Period", /^roman/i],
];

const MATERIALS = [
  ["Faience, pottery and clay", /faience|pottery|mud|egyptian blue/i],
  ["Ivory", /ivory/i],
  ["Metal", /gold|silver|bronze|metal/i],
  ["Papyrus and cartonnage", /papyrus|cartonnage/i],
  ["Wood", /wood|cedar|ebony/i],
  [
    "Stone",
    /stone|quartzite|travertine|greywacke|gneiss|schist|gran|gabbro|serpentin|jasper|lapis|wacke/i,
  ],
];

const OTHER = "Other";

export const PERIOD_NAMES = [...PERIODS.map(([name]) => name), OTHER];
export const MATERIAL_NAMES = [...MATERIALS.map(([name]) => name), OTHER];

const findGroup = (groups, text) =>
  groups.find(([, pattern]) => pattern.test(text))?.[0] ?? OTHER;

export const periodGroup = (object) => findGroup(PERIODS, object.period);

/** Groups by the first material listed, which is the main one. */
export const materialGroup = (object) =>
  findGroup(MATERIALS, object.material.split(/[,;]/)[0]);

export const DEFAULT_FILTERS = Object.freeze({
  q: "",
  period: "",
  material: "",
  century: "",
  sort: "oldest",
});

const midYear = (object) => (object.startYear + object.endYear) / 2;

/** Numbers centuries by their first year: -14 starts in 1400 BCE, 1 in 100 CE. */
export const centuryOf = (object) => Math.floor(midYear(object) / 100);

export function centuryLabel(century) {
  const start = century * 100;
  if (century < 0) return `${-start}–${-start - 99} BCE`;
  return `${start || 1}–${start + 99} CE`;
}

// Objects without a recorded height always go last.
const byHeight = (direction) => (a, b) => {
  const first = a.sizeCm.height;
  const second = b.sizeCm.height;
  if (first === null || second === null) {
    return (first === null) - (second === null);
  }
  return direction * (first - second);
};

const SORTS = {
  oldest: (a, b) => midYear(a) - midYear(b),
  newest: (a, b) => midYear(b) - midYear(a),
  tallest: byHeight(-1),
  smallest: byHeight(1),
  title: (a, b) => a.title.localeCompare(b.title, "en"),
};

const normalise = (text) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function matchesSearch(object, query) {
  const text = normalise(
    [
      object.title,
      object.material,
      object.place,
      object.period,
      object.dynasty,
      object.reign,
    ].join(" "),
  );
  return normalise(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function filterObjects(objects, filters) {
  return objects.filter(
    (object) =>
      (!filters.period || periodGroup(object) === filters.period) &&
      (!filters.material || materialGroup(object) === filters.material) &&
      (!filters.century || centuryOf(object) === Number(filters.century)) &&
      matchesSearch(object, filters.q.trim()),
  );
}

export const sortObjects = (objects, sort) =>
  [...objects].sort(SORTS[sort] ?? SORTS.oldest);

/** Reads filters from a query string and ignores values it does not know. */
export function parseFilters(search) {
  const params = new URLSearchParams(search);
  const oneOf = (key, allowed) =>
    allowed.includes(params.get(key)) ? params.get(key) : DEFAULT_FILTERS[key];

  return {
    q: params.get("q") ?? "",
    period: oneOf("period", PERIOD_NAMES),
    material: oneOf("material", MATERIAL_NAMES),
    century: /^-?\d+$/.test(params.get("century")) ? params.get("century") : "",
    sort: oneOf("sort", Object.keys(SORTS)),
  };
}

/** Builds a query string that holds only the filters that were changed. */
export function formatFilters(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== DEFAULT_FILTERS[key]) params.set(key, value);
  }
  return params.toString();
}
