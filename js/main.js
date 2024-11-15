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
import { setUpTimeline } from "./timeline.js";

const gallery = document.querySelector("#gallery");
const status = document.querySelector("#status");
const clearButton = document.querySelector("#clear");
const form = document.querySelector("#controls");
const timelineElement = document.querySelector("#timeline");
const dialogElement = document.querySelector("#object-dialog");

function start(objects) {
  let filters = parseFilters(location.search);
  const controls = setUpControls(form, objects, update);
  const timeline = setUpTimeline(timelineElement, objects, (century) =>
    update({ century }),
  );
  const dialog = setUpDialog(dialogElement, leaveObjectPage);
  const objectsById = new Map(objects.map((object) => [object.id, object]));

  function render() {
    const matches = filterObjects(objects, filters);
    renderGallery(gallery, sortObjects(matches, filters.sort));
    controls.show(filters);
    timeline.show(
      filterObjects(objects, { ...filters, century: "" }),
      filters.century,
    );

    status.textContent = matches.length
      ? `Showing ${matches.length} of ${objects.length} objects`
      : "No objects match. Try fewer words or clear the filters.";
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

  function leaveObjectPage() {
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
    showObjectFromUrl();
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

  form.hidden = false;
  timelineElement.hidden = false;
  render();
  timeline.reveal();
  showObjectFromUrl();
}

try {
  start(await loadObjects());
} catch (error) {
  console.error(error);
  status.textContent = "The collection could not be loaded. Please reload the page.";
}
