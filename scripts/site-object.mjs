// Turns a record from The Met's API into the object the site uses.

// Some text fields contain HTML, for example <em> around species names.
const cleanText = (text) =>
  (text ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// The museum writes both "B.C." and "BCE".
const cleanDate = (text) => cleanText(text).replace(/B\.\s?C\.(\s?E\.)?/g, "BCE");

// An object can have several "Overall" measurements, in no fixed order: its
// beads, its frame, or the object itself. Only the last kind has no description.
// If that does not leave exactly one, the size is unknown rather than a guess.
export function getSize(measurements) {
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

export function toSiteObject(source) {
  return {
    id: source.objectID,
    title: cleanText(source.title),
    date: cleanDate(source.objectDate),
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
