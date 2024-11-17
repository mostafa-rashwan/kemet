const KEY = "kemet-saved";

// Storage can be blocked or hold something unexpected. The site still works
// then, but saved objects last only until the page is closed.
function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}

export function createSavedObjects() {
  const ids = new Set(read());

  return {
    has: (id) => ids.has(id),
    toggle(id) {
      if (!ids.delete(id)) ids.add(id);
      try {
        localStorage.setItem(KEY, JSON.stringify([...ids]));
      } catch {
        // Keep the change in memory.
      }
    },
  };
}
