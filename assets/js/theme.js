// Theme toggle. The initial theme is applied by an inline script in baseof.html
// (saved choice, else the system preference) so the page never flashes.
(function () {
  var toggle = document.querySelector(".theme-toggle");
  var meta = document.querySelector("meta[name=theme-color]");

  function sync() {
    var dark = document.body.classList.contains("dark-theme");
    if (meta) meta.setAttribute("content", dark ? "#0d1117" : "#ffffff");
    if (toggle) toggle.setAttribute("aria-pressed", dark ? "true" : "false");
  }

  sync();

  if (!toggle) return;
  toggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-theme");
    try {
      localStorage.setItem("theme", document.body.classList.contains("dark-theme") ? "dark" : "light");
    } catch (e) {}
    sync();
  });
})();
