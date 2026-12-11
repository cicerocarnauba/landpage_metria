(() => {
  const items = Array.from(document.querySelectorAll('.nav-links a'), link => ({
    link,
    section: document.querySelector(link.hash)
  }));
  let scheduled = false;

  function updateCurrentSection() {
    const readingPosition = window.innerHeight * 0.25;
    for (const { link, section } of items) {
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= readingPosition && bottom > readingPosition) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    scheduled = false;
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  updateCurrentSection();
})();
