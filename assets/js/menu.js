// Mobile menu. CSS hides it on small screens unless it has the "open" class.
(function () {
  var trigger = document.querySelector(".menu-trigger");
  var menu = document.querySelector(".menu");
  if (!trigger || !menu) return;

  function set(open) {
    menu.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
  }

  trigger.addEventListener("click", function () { set(!menu.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { set(false); trigger.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!menu.contains(e.target) && !trigger.contains(e.target)) set(false);
  });
})();
