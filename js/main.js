import {
  DEFAULT_FILTERS,
  filterObjects,
  formatFilters,
  parseFilters,
  sortObjects,
} from "./collection.js";
import { setUpControls } from "./controls.js";
import { loadObjects } from "./data.js";
import { setUpDialog } from "./dialog.js";
import { renderGallery } from "./gallery.js";
import { handleMissingImages } from "./images.js";
import { createSavedObjects } from "./saved.js";
import { setUpTimeline } from "./timeline.js";
import { growImage } from "./transition.js";

const gallery = document.querySelector("#gallery");
const status = document.querySelector("#status");
const clearButton = document.querySelector("#clear");
const form = document.querySelector("#controls");
const savedFilter = document.querySelector("#saved-filter");
const timelineElement = document.querySelector("#timeline");
const dialogElement = document.querySelector("#object-dialog");

function start(objects) {
  const saved = createSavedObjects();
  const savedCheckbox = savedFilter.querySelector("input");
  let filters = parseFilters(location.search);
  const controls = setUpControls(form, objects, update);
  const timeline = setUpTimeline(timelineElement, objects, (century) =>
    update({ century }),
  );
  const dialog = setUpDialog(dialogElement, {
    saved,
    onSave: render,
    onClose: leaveObject,
  });
  const objectsById = new Map(objects.map((object) => [object.id, object]));

  // Saved objects belong to this browser, so they are not part of the address.
  function getEmptyMessage() {
    return savedCheckbox.checked
      ? "No saved objects here. Open an object to save it."
      : "No objects match. Try fewer words or clear the filters.";
  }

  function render() {
    const savedObjects = objects.filter((object) => saved.has(object.id));
    const source = savedCheckbox.checked ? savedObjects : objects;
    const matches = filterObjects(source, filters);
    renderGallery(gallery, sortObjects(matches, filters.sort), saved);
    controls.show(filters);
    timeline.show(
      filterObjects(source, { ...filters, century: "" }),
      filters.century,
    );

    status.textContent = matches.length
      ? `Showing ${matches.length} of ${objects.length} objects`
      : getEmptyMessage();
    savedFilter.querySelector("span").textContent =
      `Saved only (${savedObjects.length})`;
    clearButton.hidden =
      formatFilters({ ...filters, sort: DEFAULT_FILTERS.sort }) === "";
  }

  function getUrl(objectId) {
    const params = new URLSearchParams(formatFilters(filters));
    if (objectId) params.set("object", objectId);
    return params.size ? `?${params}` : location.pathname;
  }

  function update(changes) {
    filters = { ...filters, ...changes };
    history.replaceState(null, "", getUrl());
    render();
  }

  // An open object has its own address, so it can be shared and the browser's
  // Back button closes it.
  const getObjectFromUrl = () =>
    objectsById.get(Number(new URLSearchParams(location.search).get("object")));

  function showObjectFromUrl() {
    const object = getObjectFromUrl();
    if (object) dialog.open(object);
    else dialog.close();
  }

  function leaveObject(object) {
    // Saving redraws the cards, so return focus to the new copy.
    gallery
      .querySelector(`[data-object-id="${object.id}"]`)
      ?.focus({ preventScroll: true });

    if (!getObjectFromUrl()) return; // Back was used, the address is right.
    if (history.state?.openedHere) history.back();
    else history.replaceState(null, "", getUrl());
  }

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest("[data-object-id]");
    // Let the browser handle "open in new tab" and similar clicks.
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState({ openedHere: true }, "", getUrl(link.dataset.objectId));
    growImage(
      link.querySelector("img"),
      dialogElement.querySelector("img"),
      showObjectFromUrl,
    );
  });

  addEventListener("popstate", () => {
    const newFilters = parseFilters(location.search);
    if (formatFilters(newFilters) !== formatFilters(filters)) {
      filters = newFilters;
      render();
    }
    showObjectFromUrl();
  });

  clearButton.addEventListener("click", () => {
    update({ ...DEFAULT_FILTERS, sort: filters.sort });
    form.elements.q.focus();
  });

  savedCheckbox.addEventListener("change", render);

  form.hidden = false;
  savedFilter.hidden = false;
  timelineElement.hidden = false;
  render();
  timeline.reveal();
  showObjectFromUrl();
}

handleMissingImages();

try {
  start(await loadObjects());
} catch (error) {
  console.error(error);
  status.textContent = "The collection could not be loaded. Please reload the page.";
}
