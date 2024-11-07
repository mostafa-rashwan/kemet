import { loadObjects } from "./data.js";
import { renderGallery } from "./gallery.js";

const gallery = document.querySelector("#gallery");
const status = document.querySelector("#status");

try {
  const objects = await loadObjects();
  renderGallery(gallery, objects);
  status.textContent = `${objects.length} objects, oldest first`;
} catch (error) {
  console.error(error);
  status.textContent = "The collection could not be loaded. Please reload the page.";
}
