const MISSING = new URL("../images/missing.svg", import.meta.url).href;

function replaceIfBroken(image) {
  // Stop if the replacement itself fails, or this would never end.
  if (image.src !== MISSING) image.src = MISSING;
}

/** Shows a plain placeholder for any image that fails to load. */
export function handleMissingImages() {
  // Error events do not bubble, so listen while they travel down the page.
  document.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement) replaceIfBroken(event.target);
    },
    true,
  );

  // Images in the HTML can fail before this script runs.
  for (const image of document.images) {
    if (image.src && image.complete && image.naturalWidth === 0) {
      replaceIfBroken(image);
    }
  }
}
