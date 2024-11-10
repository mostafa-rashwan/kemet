import {
  MATERIAL_NAMES,
  PERIOD_NAMES,
  materialGroup,
  periodGroup,
} from "./collection.js";

// Adds one option per group that has objects, with the number of objects.
function addOptions(select, names, objects, getGroup) {
  for (const name of names) {
    const count = objects.filter((object) => getGroup(object) === name).length;
    if (count > 0) select.add(new Option(`${name} (${count})`, name));
  }
}

export function setUpControls(form, objects, onChange) {
  const { q, period, material, sort } = form.elements;
  addOptions(period, PERIOD_NAMES, objects, periodGroup);
  addOptions(material, MATERIAL_NAMES, objects, materialGroup);

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", () =>
    onChange({
      q: q.value,
      period: period.value,
      material: material.value,
      sort: sort.value,
    }),
  );

  return {
    show(filters) {
      // Leave the search box alone while typing so the cursor does not jump.
      if (q.value !== filters.q) q.value = filters.q;
      period.value = filters.period;
      material.value = filters.material;
      sort.value = filters.sort;
    },
  };
}
