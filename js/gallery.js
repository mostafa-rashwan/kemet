function createCard(object) {
  const image = document.createElement("img");
  image.src = object.image;
  image.alt = ""; // The title right below already names the object.
  image.loading = "lazy";

  const title = document.createElement("h3");
  title.textContent = object.title;

  const date = document.createElement("p");

  const link = document.createElement("a");
  link.className = "card-link";
  link.href = `?object=${object.id}`;
  link.dataset.objectId = object.id;
  link.append(image, title, date);

  const element = document.createElement("li");
  element.append(link);

  return {
    element,
    showSaved(isSaved) {
      date.textContent = isSaved ? `${object.date}, saved` : object.date;
    },
  };
}

export function setUpGallery(list, objects) {
  // Each card is made once and then moved, so typing in the search box does
  // not load its image again.
  const cards = new Map(objects.map((object) => [object.id, createCard(object)]));

  return {
    show(matches, saved) {
      list.replaceChildren(
        ...matches.map(({ id }) => {
          const card = cards.get(id);
          card.showSaved(saved.has(id));
          return card.element;
        }),
      );
    },
  };
}
