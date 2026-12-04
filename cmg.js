(() => {
  "use strict";

  const menuButton = document.querySelector(".directory-toggle");
  const directory = document.querySelector(".directory");
  const profileButton = document.querySelector(".profile-toggle");
  const profilePanel = document.querySelector("#profile-panel");

  if (menuButton && directory) {
    menuButton.addEventListener("click", () => {
      const open = directory.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });

    directory.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", () => {
        directory.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (profileButton && profilePanel) {
    profileButton.addEventListener("click", () => {
      const expanded = profileButton.getAttribute("aria-expanded") === "true";
      profileButton.setAttribute("aria-expanded", String(!expanded));
      profilePanel.hidden = expanded;
    });
  }

  document.querySelectorAll(".program").forEach((program) => {
    const marker = program.querySelector("summary i");
    const summary = program.querySelector("summary");
    if (marker && summary) {
      const update = () => { marker.textContent = program.open ? "−" : "+"; };
      program.addEventListener("toggle", update);
      update();
    }
  });

  // Character counters are retained for the eventual service integration.
  // Submission controls remain disabled until a secure backend is configured.
  const counters = [
    ["#public-message", "#public-count", 124],
    ["#private-message", "#private-count", 555]
  ];
  counters.forEach(([inputSelector, counterSelector, max]) => {
    const input = document.querySelector(inputSelector);
    const counter = document.querySelector(counterSelector);
    if (!input || !counter) return;
    const update = () => { counter.textContent = `${input.value.length} / ${max}`; };
    input.addEventListener("input", update);
    update();
  });
})();
