// Draws an object next to a person or a hand. One SVG unit is one centimetre,
// so both shapes always share the same scale.

const SVG = "http://www.w3.org/2000/svg";

// Each shape is [element, attributes], drawn from the top left corner.
const PERSON = {
  height: 170,
  width: 56,
  description: "an adult 170 cm tall",
  shapes: [
    ["circle", { cx: 28, cy: 12, r: 12 }],
    ["rect", { x: 11, y: 28, width: 34, height: 66, rx: 10 }],
    ["rect", { x: 0, y: 30, width: 8, height: 62, rx: 4 }],
    ["rect", { x: 48, y: 30, width: 8, height: 62, rx: 4 }],
    ["rect", { x: 11, y: 80, width: 15, height: 90, rx: 6 }],
    ["rect", { x: 30, y: 80, width: 15, height: 90, rx: 6 }],
  ],
};

const HAND = {
  height: 18,
  width: 11.5,
  description: "a hand 18 cm long",
  shapes: [
    ["rect", { x: 3, y: 8, width: 8.5, height: 10, rx: 2 }],
    ["rect", { x: 3, y: 2.4, width: 1.8, height: 9, rx: 0.9 }],
    ["rect", { x: 5.2, y: 0.6, width: 1.8, height: 10, rx: 0.9 }],
    ["rect", { x: 7.4, y: 0, width: 1.8, height: 10, rx: 0.9 }],
    ["rect", { x: 9.6, y: 1.4, width: 1.8, height: 10, rx: 0.9 }],
    [
      "rect",
      { x: 3.2, y: 7.6, width: 2, height: 9, rx: 1, transform: "rotate(-32 4.2 16)" },
    ],
  ],
};

const HAND_LIMIT_CM = 40;

/** Works out what to draw, or null when the height is unknown. */
export function getScale({ height, width, length }) {
  if (!height) return null;
  const objectWidth = width ?? length;
  const largest = Math.max(height, objectWidth ?? 0);

  return {
    height,
    width: objectWidth,
    reference: largest < HAND_LIMIT_CM ? HAND : PERSON,
  };
}

function createShape(name, attributes) {
  const shape = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) {
    shape.setAttribute(key, value);
  }
  return shape;
}

export function createScaleFigure(object) {
  const scale = getScale(object.sizeCm);
  if (!scale) return null;

  const { height, width, reference } = scale;
  const totalHeight = Math.max(height, reference.height);
  const gap = reference.width * 0.4;
  // Without a width, a thin bar still shows the height.
  const drawnWidth = width ?? totalHeight * 0.02;

  const person = createShape("g", {
    class: "scale-reference",
    transform: `translate(0 ${totalHeight - reference.height})`,
  });
  person.append(...reference.shapes.map((shape) => createShape(...shape)));

  const box = createShape("rect", {
    class: "scale-object",
    x: reference.width + gap,
    y: totalHeight - height,
    width: drawnWidth,
    height,
  });

  const svg = createShape("svg", {
    viewBox: `0 0 ${reference.width + gap + drawnWidth} ${totalHeight}`,
    "aria-hidden": "true",
  });
  svg.append(person, box);

  const side = object.sizeCm.width ? "wide" : "long";
  const size = width
    ? `${height} cm high and ${width} cm ${side}`
    : `${height} cm high`;
  const caption = document.createElement("figcaption");
  caption.textContent = `The object is ${size}, shown next to ${reference.description}.`;

  const figure = document.createElement("figure");
  figure.className = "scale";
  figure.append(svg, caption);
  return figure;
}
