import {
  DEFAULT_FILTERS,
  filterObjects,
  formatFilters,
  parseFilters,
  sortObjects,
} from "./collection.js";
import { setUpControls } from "./controls.js";
import { loadObjects } from "./data.js";
import { renderGallery } from "./gallery.js";

const gallery = document.querySelector("#gallery");
const status = document.querySelector("#status");
const clearButton = document.querySelector("#clear");
const form = document.querySelector("#controls");

function start(objects) {
  let filters = parseFilters(location.search);
  const controls = setUpControls(form, objects, update);

  function render() {
    const matches = filterObjects(objects, filters);
    renderGallery(gallery, sortObjects(matches, filters.sort));
    controls.show(filters);

    status.textContent = matches.length
      ? `Showing ${matches.length} of ${objects.length} objects`
      : "No objects match. Try fewer words or clear the filters.";
    clearButton.hidden =
      formatFilters({ ...filters, sort: DEFAULT_FILTERS.sort }) === "";
  }

  function update(changes) {
    filters = { ...filters, ...changes };
    const query = formatFilters(filters);
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
    render();
  }

  clearButton.addEventListener("click", () => {
    update({ ...DEFAULT_FILTERS, sort: filters.sort });
    form.elements.q.focus();
  });

  form.hidden = false;
  render();
}

try {
  start(await loadObjects());
} catch (error) {
  console.error(error);
  status.textContent = "The collection could not be loaded. Please reload the page.";
}
