import { centuryLabel, centuryOf } from "./collection.js";

const HINT = "Each bar is a century. Select one to filter the collection.";
const TICK_EVERY = 5;

const countObjects = (count) => `${count} ${count === 1 ? "object" : "objects"}`;

function countByCentury(objects) {
  const counts = new Map();
  for (const object of objects) {
    const century = centuryOf(object);
    counts.set(century, (counts.get(century) ?? 0) + 1);
  }
  return counts;
}

function createBar(century, column, total, highest) {
  const bar = document.createElement("button");
  bar.type = "button";
  bar.className = "timeline-bar";
  bar.dataset.century = century;
  bar.style.gridColumn = column;
  bar.style.setProperty("--total", total / highest);

  if (total === highest) {
    const label = document.createElement("span");
    label.className = "timeline-peak";
    label.textContent = total;
    bar.append(label);
  }
  return bar;
}

function createTick(century, column) {
  const tick = document.createElement("span");
  tick.style.gridColumn = column;
  tick.textContent = century === 0 ? "1 CE" : `${-century * 100} BCE`;
  return tick;
}

export function setUpTimeline(root, objects, onSelect) {
  const readout = root.querySelector("[data-readout]");
  const plot = root.querySelector("[data-plot]");
  const axis = root.querySelector("[data-axis]");

  const totals = countByCentury(objects);
  const first = Math.min(...totals.keys());
  const last = Math.max(...totals.keys());
  const highest = Math.max(...totals.values());
  root.style.setProperty("--columns", last - first + 1);

  const bars = [];
  for (let century = first; century <= last; century++) {
    const column = century - first + 1;
    if (totals.has(century)) {
      bars.push(createBar(century, column, totals.get(century), highest));
    }
    if (century % TICK_EVERY === 0) axis.append(createTick(century, column));
  }
  plot.append(...bars);

  let selected = "";
  const describe = (bar) => {
    readout.textContent = bar ? bar.getAttribute("aria-label") : HINT;
  };
  const showSelected = () =>
    describe(bars.find((bar) => bar.dataset.century === selected));

  // The bars are one tab stop. Arrow keys move between them.
  const setTabStop = (current) => {
    for (const bar of bars) bar.tabIndex = bar === current ? 0 : -1;
  };

  plot.addEventListener("keydown", (event) => {
    const enabled = bars.filter((bar) => !bar.disabled);
    const index = enabled.indexOf(document.activeElement);
    const next = {
      ArrowLeft: enabled[index - 1],
      ArrowRight: enabled[index + 1],
      Home: enabled[0],
      End: enabled.at(-1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    setTabStop(next);
    next.focus();
  });

  plot.addEventListener("click", (event) => {
    const bar = event.target.closest(".timeline-bar");
    if (!bar) return;
    const { century } = bar.dataset;
    onSelect(century === selected ? "" : century);
  });

  plot.addEventListener("pointerover", (event) => {
    const bar = event.target.closest(".timeline-bar");
    if (bar) describe(bar);
  });
  plot.addEventListener("pointerleave", showSelected);
  plot.addEventListener("focusin", (event) => describe(event.target));
  plot.addEventListener("focusout", showSelected);

  return {
    /** `matches` are the objects left by every filter except the century. */
    show(matches, century) {
      selected = century;
      const counts = countByCentury(matches);

      for (const bar of bars) {
        const count = counts.get(Number(bar.dataset.century)) ?? 0;
        const isSelected = bar.dataset.century === selected;
        bar.style.setProperty("--matches", count / highest);
        bar.disabled = count === 0 && !isSelected;
        bar.setAttribute("aria-pressed", isSelected);
        bar.setAttribute(
          "aria-label",
          `${centuryLabel(Number(bar.dataset.century))}: ${countObjects(count)}`,
        );
      }

      root.classList.toggle("has-selection", selected !== "");
      const focused = bars.find((bar) => bar === document.activeElement);
      setTabStop(
        focused ??
          bars.find((bar) => bar.dataset.century === selected) ??
          bars.find((bar) => !bar.disabled),
      );
      if (focused) describe(focused);
      else showSelected();
    },

    /** Scrolls the selected or busiest century into view on small screens. */
    reveal() {
      const bar =
        bars.find((bar) => bar.dataset.century === selected) ??
        bars.find((bar) => totals.get(Number(bar.dataset.century)) === highest);
      const scroller = plot.parentElement;
      scroller.scrollLeft =
        bar.offsetLeft - (scroller.clientWidth - bar.offsetWidth) / 2;
    },
  };
}
