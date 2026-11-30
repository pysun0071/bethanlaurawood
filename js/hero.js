// Lattice hero — hover labels on the cube rooms (desktop only, like the reference).
// To make a room clickable, add data-href="/your/page" to its <polygon>.
(function () {
  document.querySelectorAll(".lt-hero").forEach(function (hero) {
    hero.querySelectorAll(".lt-hero__trigger").forEach(function (trigger) {
      var name = trigger.getAttribute("data-label");
      var label = hero.querySelector('.lt-hero__label[data-label="' + name + '"]');
      if (!label) return;

      trigger.addEventListener("mouseenter", function () {
        if (window.innerWidth <= 980) return;
        label.setAttribute("data-active", "true");
      });
      trigger.addEventListener("mouseleave", function () {
        label.setAttribute("data-active", "false");
      });
      trigger.addEventListener("click", function () {
        var href = trigger.getAttribute("data-href");
        if (href && window.innerWidth > 980) window.location.href = href;
      });
    });
  });
})();

