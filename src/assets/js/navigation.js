(() => {
  const items = Array.from(
    document.querySelectorAll(".nav-links a"),
    (link) => ({
      link,
      section: document.querySelector(link.hash),
    }),
  ).filter((item) => item.section);

  if (!items.length) return;

  let scheduled = false;
  function updateNavigationTheme() {
    const darkSections = Array.from(document.querySelectorAll(".trust"));

    const isDesktop = window.matchMedia("(min-width: 861px)").matches;

    const darkRects = darkSections.map((section) =>
      section.getBoundingClientRect(),
    );

    for (const { link } of items) {
      const rect = link.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const centerX = rect.right - 8;

      const isDark =
        isDesktop &&
        darkRects.some(
          (area) =>
            centerY >= area.top &&
            centerY <= area.bottom &&
            centerX >= area.left &&
            centerX <= area.right,
        );

      link.classList.toggle("is-dark", isDark);
    }
  }
  function updateCurrentSection() {
    const readingPosition = window.innerHeight * 0.25;

    let current = items[0].link;

    for (const item of items) {
      const top = item.section.getBoundingClientRect().top;

      if (top <= readingPosition) {
        current = item.link;
      }
    }

    // Garante a última seção ativa no final da página
    const reachedBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 4;

    if (reachedBottom) {
      current = items[items.length - 1].link;
    }

    for (const { link } of items) {
      if (link === current) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }

    updateNavigationTheme();

    scheduled = false;
  }

  function scheduleUpdate() {
    if (scheduled) return;

    scheduled = true;
    requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener("scroll", scheduleUpdate, {
    passive: true,
  });

  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);

  updateCurrentSection();
})();
