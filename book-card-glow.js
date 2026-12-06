document.querySelectorAll('.showcase-illustrated .showcase-book, .book-stage').forEach((card) => {
  function showLight(event) {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--glow-x', `${event.clientX - box.left}px`);
    card.style.setProperty('--glow-y', `${event.clientY - box.top}px`);
    card.classList.add('is-glowing');
  }
  card.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') showLight(event); });
  card.addEventListener('pointermove', showLight);
  card.addEventListener('pointerdown', showLight);
  card.addEventListener('pointerleave', () => card.classList.remove('is-glowing'));
  card.addEventListener('pointercancel', () => card.classList.remove('is-glowing'));
  card.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'touch') setTimeout(() => card.classList.remove('is-glowing'), 300);
  });
});
