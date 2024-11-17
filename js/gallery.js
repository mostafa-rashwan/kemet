function createCard(object, isSaved) {
  const image = document.createElement("img");
  image.src = object.image;
  image.alt = ""; // The title right below already names the object.
  image.loading = "lazy";

  const title = document.createElement("h3");
  title.textContent = object.title;

  const date = document.createElement("p");
  date.textContent = isSaved ? `${object.date}, saved` : object.date;

  const link = document.createElement("a");
  link.className = "card-link";
  link.href = `?object=${object.id}`;
  link.dataset.objectId = object.id;
  link.append(image, title, date);

  const card = document.createElement("li");
  card.className = "card";
  card.append(link);
  return card;
}

export function renderGallery(list, objects, saved) {
  list.replaceChildren(
    ...objects.map((object) => createCard(object, saved.has(object.id))),
  );
}
