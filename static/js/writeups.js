(() => {
  const form = document.querySelector("#writeups-controls");
  if (!form) return;

  const status = document.querySelector("#writeups-status");
  const entries = [...document.querySelectorAll(".writeup-entry")];
  const fields = [
    "difficulty", "os", "approach", "vulnerability", "technology", "technique"
  ];
  const normalize = value => String(value).trim().toLowerCase();

  const items = entries.map(element => {
    const data = element.dataset;

    return {
      element,
      title: data.title,
      description: data.description,
      platform: data.platform,
      date: data.date,
      year: data.year,
      service: JSON.parse(data.service || "[]"),
      cve: JSON.parse(data.cve || "[]"),
      published: Number(data.published),
      released: data.released ? Number(data.released) : -Infinity,
      difficulty: data.difficulty ? [data.difficulty] : [],
      os: data.os ? [data.os] : [],
      approach: data.approach ? [data.approach] : [],
      vulnerability: JSON.parse(data.vulnerability),
      technology: JSON.parse(data.technology),
      language: JSON.parse(data.language || "[]"),
      technique: JSON.parse(data.technique || "[]")
    };
  });

  fields.forEach(field => {
    const select = form.elements.namedItem(field);
    const values = [...new Set(items.flatMap(item => item[field]))]
      .sort((a, b) => a.localeCompare(b, "en"));

    values.forEach(value => {
      if (![...select.options].some(option => option.value === value)) {
        select.add(new Option(value, value));
      }
    });
  });

  const quick = form.querySelector(".machine-quick");
  const all = quick.querySelector("button");
  const shortcuts = [];
  for (const field of ["difficulty", "os", "technology"]) {
    const select = form.elements.namedItem(field);
    const options = [...select.options].slice(1);
    if (field === "difficulty") {
      const levels = ["easy", "medium", "hard", "insane"];
      options.sort((a, b) => levels.indexOf(normalize(a.value)) - levels.indexOf(normalize(b.value)));
    }
    options.slice(0, field === "difficulty" ? 4 : 2).forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option.text;
      button.addEventListener("click", () => {
        select.value = select.value === option.value ? "" : option.value;
        update();
      });
      quick.append(button);
      shortcuts.push({ button, select, option });
    });
  }
  all.addEventListener("click", () => {
    fields.forEach(field => { form.elements.namedItem(field).value = ""; });
    form.elements.namedItem("query").value = "";
    update();
  });

  function readLocation() {
    const params = new URLSearchParams(location.search);
    fields.forEach(field => {
      const select = form.elements.namedItem(field);
      const requested = params.get(field) || "";
      const option = [...select.options].find(option =>
        normalize(option.value) === normalize(requested));
      select.value = option ? option.value : "";
    });
    form.elements.namedItem("query").value = params.get("q") || "";
    form.querySelector(".lib-advanced").open = fields.some(field => form.elements.namedItem(field).value);
    const sort = params.get("sort");
    form.elements.namedItem("sort").value =
      [...form.elements.namedItem("sort").options].some(option => option.value === sort) ? sort : "published";
  }

  function update(syncUrl = true) {
    const terms = normalize(form.elements.namedItem("query").value)
      .split(/\s+/)
      .filter(Boolean);

    const sort = form.elements.namedItem("sort").value;
    if (syncUrl) {
      const url = new URL(location.href);
      fields.forEach(field => {
        const value = form.elements.namedItem(field).value;
        if (value) url.searchParams.set(field, value);
        else url.searchParams.delete(field);
      });
      const query = form.elements.namedItem("query").value.trim();
      if (query) url.searchParams.set("q", query);
      else url.searchParams.delete("q");
      if (sort !== "published") url.searchParams.set("sort", sort);
      else url.searchParams.delete("sort");
      if (url.href !== location.href) history.replaceState(null, "", url);
    }
    let visible = 0;

    const descending = sort.endsWith("-desc") || ["published", "released"].includes(sort);
    const key = sort.replace(/-(asc|desc)$/, "");
    const ranks = { easy: 1, medium: 2, hard: 3, insane: 4 };
    const value = item => key === "difficulty" ? (ranks[normalize(item.difficulty[0] || "")] || null) : item[key];
    const sorted = [...items].sort((a, b) => {
      const av = value(a), bv = value(b);
      const missing = v => v == null || v === -Infinity || v === "" || (Array.isArray(v) && !v.length);
      if (missing(av) !== missing(bv)) return missing(av) ? 1 : -1;
      let order = 0;
      if (!missing(av)) order = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv), "en", { numeric: true, sensitivity: "base" });
      return (descending ? -order : order) || a.title.localeCompare(b.title, "en");
    });
    sorted.forEach(item => {
      const searchable = normalize([
        item.title, item.description, item.platform, item.date, item.year, ...item.service, ...item.cve, ...item.language,
        ...fields.flatMap(field => item[field])
      ].join(" "));

      const matchesSearch = terms.every(term => searchable.includes(term));
      const matchesFilters = fields.every(field => {
        const selected = form.elements.namedItem(field).value;
        return !selected || item[field].includes(selected);
      });

      item.element.hidden = !(matchesSearch && matchesFilters);
      if (!item.element.hidden) visible++;

      item.element.parentNode.appendChild(item.element);
    });

    document.querySelector("#writeups-empty").hidden = visible > 0;
    document.querySelector(".machine-list").hidden = !visible;
    status.textContent = `Showing ${visible} of ${items.length} ${items.length === 1 ? "writeup" : "writeups"}`;
    const filtered = fields.some(field => form.elements.namedItem(field).value);
    all.setAttribute("aria-pressed", !filtered && !terms.length);
    shortcuts.forEach(({ button, select, option }) => {
      button.setAttribute("aria-pressed", select.value === option.value);
    });
  }

  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", () => update());
  form.addEventListener("change", () => update());
  form.addEventListener("reset", () => {
    form.querySelector(".lib-advanced").open = false;
    setTimeout(update, 0);
  });

  window.addEventListener("popstate", () => {
    readLocation();
    update(false);
  });
  readLocation();
  form.hidden = false;
  update();
})();
