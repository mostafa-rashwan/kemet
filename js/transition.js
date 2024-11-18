const NAME = "object-image";

/**
 * Runs `openDialog` so the card's image appears to grow into the dialog's
 * image. Without browser support, or when the visitor prefers reduced motion,
 * the dialog simply opens.
 */
export function growImage(cardImage, dialogImage, openDialog) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) {
    openDialog();
    return;
  }

  cardImage.style.viewTransitionName = NAME;
  const transition = document.startViewTransition(() => {
    // Only one element at a time may have the name.
    cardImage.style.viewTransitionName = "";
    dialogImage.style.viewTransitionName = NAME;
    openDialog();
  });

  // A skipped transition still opens the dialog, so there is nothing to do.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    dialogImage.style.viewTransitionName = "";
  });
}
