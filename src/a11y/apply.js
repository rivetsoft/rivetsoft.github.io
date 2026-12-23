(function () {
  var key = "rivet-reading";
  var root = document.documentElement;
  var asked = {
    motion: window.matchMedia("(prefers-reduced-motion: reduce)"),
    contrast: window.matchMedia("(prefers-contrast: more), (forced-colors: active)"),
  };
  var saved = {};
  function load() {
    try {
      saved = JSON.parse(localStorage.getItem(key)) || {};
    } catch (e) {
      saved = {};
    }
  }
  function system(name) {
    return Boolean(asked[name] && asked[name].matches);
  }
  function get(name) {
    if (name === "text") return [1, 2, 3].indexOf(saved.text) < 0 ? 0 : saved.text;
    return system(name) || saved[name] === true;
  }
  function apply() {
    ["text", "contrast", "motion", "links", "font", "spacing"].forEach(function (name) {
      var value = get(name);
      if (value) root.setAttribute("data-a11y-" + name, value === true ? "" : value);
      else root.removeAttribute("data-a11y-" + name);
    });
  }
  function store() {
    apply();
    try {
      if (Object.keys(saved).length) localStorage.setItem(key, JSON.stringify(saved));
      else localStorage.removeItem(key);
    } catch (e) {}
  }
  function reload() {
    load();
    apply();
  }
  reload();
  asked.motion.addEventListener("change", apply);
  asked.contrast.addEventListener("change", apply);
  window.addEventListener("storage", reload);
  window.addEventListener("pageshow", reload);
  window.rivetReading = {
    get: get,
    system: system,
    set: function (name, value) {
      if (value) saved[name] = value;
      else delete saved[name];
      store();
    },
    reset: function () {
      saved = {};
      store();
    },
  };
})();
