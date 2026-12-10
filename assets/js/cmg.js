(() => {
  "use strict";

  const menuButton = document.querySelector(".directory-toggle");
  const directory = document.querySelector(".directory");
  const directoryProfileButton = document.querySelector("#directory-profile-toggle");
  const profileDrawer = document.querySelector("#profile-drawer");
  const profileDrawerToggle = document.querySelector("#profile-drawer-toggle");
  const profileDrawerPanel = document.querySelector("#profile-drawer-panel");
  const profilePersonToggle = document.querySelector("#profile-person-toggle");
  const profilePersonDetails = document.querySelector("#profile-person-details");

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

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && directory.classList.contains("is-open")) {
        directory.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.focus();
      }
    });
  }

  if (profileDrawer && profileDrawerToggle && profileDrawerPanel) {
    const setProfileOpen = (open, expandPerson = false) => {
      profileDrawer.classList.toggle("is-open", open);
      profileDrawerPanel.setAttribute("aria-hidden", String(!open));
      profileDrawerToggle.setAttribute("aria-expanded", String(open));
      profileDrawerToggle.setAttribute("aria-label", `${open ? "Close" : "Open"} profile drawer`);
      if (directoryProfileButton) {
        directoryProfileButton.setAttribute("aria-expanded", String(open));
      }

      if (expandPerson && profilePersonToggle && profilePersonDetails) {
        profilePersonToggle.setAttribute("aria-expanded", "true");
        profilePersonDetails.hidden = false;
      }
    };

    profileDrawerToggle.addEventListener("click", () => {
      const open = profileDrawer.classList.contains("is-open");
      setProfileOpen(!open);
    });

    directoryProfileButton?.addEventListener("click", () => {
      setProfileOpen(true, true);
      directory?.classList.remove("is-open");
      menuButton?.setAttribute("aria-expanded", "false");
    });

    profilePersonToggle?.addEventListener("click", () => {
      const expanded = profilePersonToggle.getAttribute("aria-expanded") === "true";
      profilePersonToggle.setAttribute("aria-expanded", String(!expanded));
      if (profilePersonDetails) profilePersonDetails.hidden = expanded;
    });

    profileDrawer.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", () => {
        setProfileOpen(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && profileDrawer.classList.contains("is-open")) {
        setProfileOpen(false);
        profileDrawerToggle.focus();
      }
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
    ["#public-handle", "#handle-count", 24],
    ["#public-subject", "#subject-count", 80],
    ["#public-message", "#public-count", 555],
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

  const publicComposeForm = document.querySelector("#public-compose-form");
  const publicComposeStatus = document.querySelector("#public-compose-status");
  if (publicComposeForm && publicComposeStatus) {
    publicComposeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(publicComposeForm);
      const handle = String(data.get("handle") || "").trim();
      const subject = String(data.get("subject") || "").trim();
      const message = String(data.get("message") || "").trim();
      const consent = document.querySelector("#public-consent")?.checked;

      if (!handle || !subject || !message || !consent) {
        publicComposeStatus.textContent = "COMPOSER NOT OPENED · COMPLETE ALL PUBLICATION FIELDS";
        publicComposeStatus.style.color = "var(--red)";
        return;
      }

      const body = [
        `Temporary hot-seat handle: ${handle}`,
        `Public subject: ${subject}`,
        "",
        message,
        "",
        "Public publication consent: confirmed"
      ].join("\n");
      const mailto = `mailto:1hp.xenograph@proton.me?subject=${encodeURIComponent(`[CMG] ${subject}`)}&body=${encodeURIComponent(body)}`;
      publicComposeStatus.textContent = "EMAIL COMPOSER OPENED · DELIVERY NOT CONFIRMED";
      publicComposeStatus.style.color = "var(--gold)";
      window.location.href = mailto;
    });
  }

  const terminalButton = document.querySelector("#terminal-demo");
  const terminalStage = document.querySelector("#terminal-stage");
  const terminalStatus = document.querySelector("#terminal-status");
  const phases = [
    "STATIC MAGNIFICATION",
    "TEMPORAL PARALLAX",
    "PRISM CORRESPONDENCE",
    "SINGULAR CONVERGENCE",
    "HONEYCOMB PROPAGATION",
    "SHIELD RECONSTITUTION"
  ];
  const phaseDurations = [650, 650, 650, 650, 2100, 650];

  if (terminalButton && terminalStage && terminalStatus) {
    terminalButton.addEventListener("click", () => {
      terminalButton.disabled = true;
      let phase = 0;

      const advance = () => {
        terminalStage.dataset.phase = String(phase + 1);
        terminalStatus.textContent = `LOCAL VISUAL DEMO · PHASE ${phase + 1}/${phases.length}: ${phases[phase]}`;
        phase += 1;

        if (phase < phases.length) {
          window.setTimeout(advance, phaseDurations[phase - 1]);
          return;
        }

        window.setTimeout(() => {
          terminalStage.dataset.phase = "0";
          terminalStatus.textContent = "DEMO COMPLETE · NO DIAGNOSTIC CLAIM";
          terminalButton.disabled = false;
        }, 650);
      };

      advance();
    });
  }
})();
