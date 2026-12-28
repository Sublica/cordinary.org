/* The message journey below the cover. */
(() => {
  'use strict';

  const root = document.documentElement;
  const story = document.querySelector('[data-signal-story]');
  const steps = [...story.querySelectorAll('[data-story-step]')];
  const packet = story.querySelector('.packet');
  const paused = () => root.dataset.motion === 'paused';
  let phase = 0;

  function select(index) {
    phase = index;
    story.dataset.stage = steps[index].dataset.storyStep;
    story.toggleAttribute('data-still', paused());
    steps.forEach((step, i) => step.setAttribute('aria-pressed', String(i === index)));
  }

  steps.forEach((step, index) => {
    step.disabled = false;
    step.addEventListener('click', () => select(index));
    step.addEventListener('keydown', (event) => {
      const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
      if (!delta) return;
      event.preventDefault();
      const next = (index + delta + steps.length) % steps.length;
      steps[next].focus();
      select(next);
    });
  });

  // A completed trip advances its caption and the highlighted step together.
  packet.addEventListener('animationend', (event) => {
    if (event.target === packet && !paused()) select((phase + 1) % steps.length);
  });
  document.addEventListener('cordinary:motion', () => {
    if (!paused()) {
      story.removeAttribute('data-still');
      return;
    }
    if (!onScreen) story.setAttribute('data-still', '');
  });
  let onScreen = false;
  if (paused()) story.setAttribute('data-still', '');
  const visibility = () => story.classList.toggle('is-visible', onScreen && !document.hidden);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    visibility();
  }).observe(story);
  document.addEventListener('visibilitychange', visibility);
})();
