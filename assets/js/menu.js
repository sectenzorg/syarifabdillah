// Mobile menu
(function () {
  var trigger = document.querySelector(".menu-trigger");
  var menu = document.querySelector(".menu");
  var query = getComputedStyle(document.body).getPropertyValue("--phoneWidth").trim() || "(max-width: 684px)";
  var mq = window.matchMedia(query);

  function update() {
    var mobile = mq.matches;
    if (trigger) {
      trigger.classList.toggle("hidden", !mobile);
      trigger.setAttribute("aria-expanded", "false");
    }
    if (menu) menu.classList.toggle("hidden", mobile);
  }

  update();
  if (mq.addEventListener) mq.addEventListener("change", update);
  else window.addEventListener("resize", update);

  if (trigger && menu) {
    trigger.addEventListener("click", function () {
      var hidden = menu.classList.toggle("hidden");
      trigger.setAttribute("aria-expanded", hidden ? "false" : "true");
    });
  }
})();
