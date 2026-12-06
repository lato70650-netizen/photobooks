(() => {
  const selector = '.showcase-illustrated .showcase-book, .book-stage';
  const reduceGlowMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showLight(card, x, y) {
    const box = card.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const glowX = reduceGlowMotion.matches ? 50 : (x - box.left) / box.width * 100;
    const glowY = reduceGlowMotion.matches ? 50 : (y - box.top) / box.height * 100;
    card.style.setProperty('--glow-x', `${Math.max(0, Math.min(100, glowX))}%`);
    card.style.setProperty('--glow-y', `${Math.max(0, Math.min(100, glowY))}%`);
    card.classList.add('is-glowing');
  }

  document.querySelectorAll(selector).forEach((card) => {
    const showPointerLight = (event) => {
      if (event.pointerType !== 'touch') showLight(card, event.clientX, event.clientY);
    };
    const hidePointerLight = (event) => {
      if (event.pointerType !== 'touch') card.classList.remove('is-glowing');
    };
    card.addEventListener('pointerenter', showPointerLight);
    card.addEventListener('pointermove', showPointerLight);
    card.addEventListener('pointerdown', showPointerLight);
    card.addEventListener('pointerleave', hidePointerLight);
    card.addEventListener('pointercancel', hidePointerLight);
  });

  let touchId = null;
  let touchCard;
  let touchPoint;
  let touchFrame;

  function clearTouchLight() {
    touchId = null;
    cancelAnimationFrame(touchFrame);
    touchFrame = undefined;
    touchCard?.classList.remove('is-glowing');
    touchCard = undefined;
  }

  function showTouchLight() {
    touchFrame = undefined;
    const { clientX, clientY } = touchPoint;
    const card = document.elementFromPoint(clientX, clientY)?.closest(selector);
    if (card !== touchCard) touchCard?.classList.remove('is-glowing');
    touchCard = card;
    if (card) showLight(card, clientX, clientY);
  }

  // Passive touch events keep arriving during native scrolling, after pointercancel.
  document.addEventListener('touchstart', (event) => {
    clearTouchLight();
    if (event.touches.length !== 1) return;
    touchPoint = event.touches[0];
    touchId = touchPoint.identifier;
    showTouchLight();
  }, { passive: true });
  document.addEventListener('touchmove', (event) => {
    if (touchId === null) return;
    if (event.touches.length !== 1) {
      clearTouchLight();
      return;
    }
    const touch = Array.from(event.touches).find((item) => item.identifier === touchId);
    if (!touch) {
      clearTouchLight();
      return;
    }
    touchPoint = touch;
    if (touchFrame === undefined) touchFrame = requestAnimationFrame(showTouchLight);
  }, { passive: true });
  document.addEventListener('touchend', (event) => {
    if (Array.from(event.changedTouches).some((touch) => touch.identifier === touchId)) clearTouchLight();
  }, { passive: true });
  document.addEventListener('touchcancel', clearTouchLight, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTouchLight();
  });
  window.addEventListener('blur', clearTouchLight);
})();
