
/* =====================================================
   COMMUNITY MODERNIZATION GRID
   Application Interaction Layer
   Humanitarian Project (+1HP)
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* ==============================================
     1. PYRAMID MENU
     ============================================== */

  const pyramidMenus = document.querySelectorAll(
    ".cmg-pyramid-menu"
  );

  pyramidMenus.forEach((menu) => {

    const trigger = menu.querySelector(
      ".cmg-pyramid-trigger"
    );

    const content = menu.querySelector(
      ".cmg-pyramid-content"
    );

    if (!trigger || !content) return;

    trigger.setAttribute("aria-haspopup", "true");
    trigger.setAttribute("aria-expanded", "false");

    const closeMenu = () => {
      menu.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      menu.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    };

    trigger.addEventListener("click", () => {

      const isOpen = menu.classList.contains("is-open");

      if (isOpen) {
        closeMenu();
      } else {
        pyramidMenus.forEach((otherMenu) => {
          const otherTrigger = otherMenu.querySelector(
            ".cmg-pyramid-trigger"
          );

          otherMenu.classList.remove("is-open");

          if (otherTrigger) {
            otherTrigger.setAttribute(
              "aria-expanded",
              "false"
            );
          }
        });

        openMenu();
      }

    });

    content.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) {
        closeMenu();
      }
    });

    menu.addEventListener("keydown", (event) => {

      if (event.key === "Escape") {
        closeMenu();
        trigger.focus();
      }

    });

  });


  /* ==============================================
     2. NAVIGATION STATE
     ============================================== */

  const navigationLinks = document.querySelectorAll(
    '.cmg-navigation a[href^="#"]'
  );

  const sections = Array.from(navigationLinks)
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  const setActiveNavigation = (activeId) => {

    navigationLinks.forEach((link) => {

      const targetId = link.getAttribute("href").slice(1);
      const active = targetId === activeId;

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }

    });

  };

  if ("IntersectionObserver" in window && sections.length) {

    const observer = new IntersectionObserver(
      (entries) => {

        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (visibleSections.length) {
          setActiveNavigation(
            visibleSections[0].target.id
          );
        }

      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.25, 0.5, 0.75]
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });

  }


  /* ==============================================
     3. ANCHOR NAVIGATION
     ============================================== */

  document.querySelectorAll('a[href^="#"]').forEach(
    (link) => {

      link.addEventListener("click", (event) => {

        const targetId = link.getAttribute("href").slice(1);

        if (!targetId) return;

        const target = document.getElementById(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches ? "auto" : "smooth",
          block: "start"
        });

        if (history.replaceState) {
          history.replaceState(null, "", "#" + targetId);
        }

      });

    }
  );


  /* ==============================================
     4. CONNECTIVITY INDICATOR
     ============================================== */

  const indicators = document.querySelectorAll(
    ".connectivity-indicator, .substrate-connectivity"
  );

  indicators.forEach((indicator) => {

    indicator.setAttribute("role", "img");

    if (!indicator.hasAttribute("aria-label")) {
      indicator.setAttribute(
        "aria-label",
        "Interface indicator"
      );
    }

  });


  /* ==============================================
     5. INITIALIZATION
     ============================================== */

  document.documentElement.classList.add(
    "cmg-initialized"
  );

});
