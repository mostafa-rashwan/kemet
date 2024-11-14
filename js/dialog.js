import { createScaleFigure } from "./scale.js";

const FACTS = [
  ["Date", (object) => object.date],
  ["Period", (object) => object.period],
  ["Dynasty", (object) => object.dynasty],
  ["Reign", (object) => object.reign],
  ["Material", (object) => object.material],
  ["Place", (object) => object.place],
  ["Dimensions", (object) => object.dimensions],
  ["Credit", (object) => object.credit],
  ["Museum no.", (object) => object.accession],
];

function createFact([label, getValue], object) {
  const term = document.createElement("dt");
  term.textContent = label;
  const detail = document.createElement("dd");
  detail.textContent = getValue(object);

  const row = document.createElement("div");
  row.append(term, detail);
  return row;
}

export function setUpDialog(dialog, onClose) {
  const image = dialog.querySelector("img");
  const title = dialog.querySelector("h2");
  const facts = dialog.querySelector("dl");
  const scale = dialog.querySelector("[data-scale]");
  const museumLink = dialog.querySelector("[data-museum-link]");
  const imageLink = dialog.querySelector("[data-image-link]");

  dialog.addEventListener("close", onClose);
  dialog.addEventListener("click", (event) => {
    // The content fills the dialog, so a click on the dialog itself can only
    // be a click on the backdrop.
    if (event.target === dialog) dialog.close();
  });

  return {
    open(object) {
      image.src = object.image;
      image.alt = object.title;
      title.textContent = object.title;
      facts.replaceChildren(
        ...FACTS.filter(([, getValue]) => getValue(object)).map((fact) =>
          createFact(fact, object),
        ),
      );
      scale.replaceChildren(...[createScaleFigure(object)].filter(Boolean));
      museumLink.href = object.url;
      imageLink.href = object.imageLarge;

      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    },
    close() {
      if (dialog.open) dialog.close();
    },
  };
}
