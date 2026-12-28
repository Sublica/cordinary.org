/* Local illustration. The glyphs and byte counts are examples. */
(() => {
  'use strict';

  const panel = document.querySelector('.record-panel');
  const canvas = panel.querySelector('#art');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.LicoTiles) return;
  const { hash, glyph, trace, INKS } = window.LicoTiles;
  const dot = panel.querySelector('.record-dot');
  const status = panel.querySelector('.record-status');
  const controls = panel.querySelector('.phases');
  const buttons = [...controls.querySelectorAll('button')];
  const notes = [...panel.querySelectorAll('.record-notes span')];
  const font = '"Bricolage Grotesque", sans-serif';
  const examples = [
    { text: 'Meet at nine?', bytes: 41 },
    { text: 'Ship it.', bytes: 36 },
    { text: 'Draft is ready.', bytes: 43 }
  ];
  const steps = [
    { name: 'write', duration: 1400, phase: 0, from: 0, to: 0 },
    { name: 'protect', duration: 1300, phase: 0, from: 0, to: 0 },
    { name: 'carry-in', duration: 1500, phase: 1, from: 0, to: 50 },
    { name: 'carry-out', duration: 1500, phase: 1, from: 50, to: 100 },
    { name: 'verify', duration: 1400, phase: 2, from: 100, to: 100 },
    { name: 'confirm-in', duration: 900, phase: 2, from: 100, to: 50 },
    { name: 'confirm-out', duration: 900, phase: 2, from: 50, to: 0 },
    { name: 'rest', duration: 1500, phase: 2, from: 0, to: 0 }
  ];

  let round = 2;
  let step = 3;
  let elapsed = 615;
  let tiles = [];
  let width, height, size, advance;
  let lastChange, lastPhase;

  // Keep each letter's advance when replacing it with its geometric glyph.
  function typeset() {
    ctx.font = `680 100px ${font}`;
    tiles = [...examples[round % examples.length].text].map((ch, i) => {
      const seed = hash(i * 53 + round * 977 + 5);
      const tall = /[A-Zbdfhijklt?]/.test(ch);
      const w = ctx.measureText(ch).width / 100;
      const h = tall ? .72 : .5;
      return { ch, w, h, shape: glyph(seed, w, h, tall), ink: INKS[seed % INKS.length] };
    });
    advance = tiles.reduce((sum, tile) => sum + tile.w, 0);
    size = Math.min(height * .94, width * .94 / advance, width / (tiles.length * .6));
    lastChange = null;
  }

  function drawLetters(name, phase, t) {
    const changing = name === 'write' || name === 'protect' || name === 'verify';
    const count = changing ? Math.min(tiles.length, Math.ceil(t * (tiles.length + 3))) : 0;
    const change = name + count;
    if (change === lastChange) return;
    lastChange = change;
    ctx.clearRect(0, 0, width, height);
    ctx.font = `680 ${size}px ${font}`;
    const baseline = height / 2 + size * .31;
    let x = (width - advance * size) / 2;
    for (const [i, tile] of tiles.entries()) {
      if (name === 'write' && i >= count) break;
      const sealed = phase === 1 || (name === 'protect' && i < count) || (name === 'verify' && i >= count);
      const w = tile.w * size;
      if (sealed && tile.ch !== ' ') {
        const h = tile.h * size;
        ctx.fillStyle = tile.ink;
        ctx.beginPath();
        trace(ctx, tile.shape, x + w * .08, baseline - h, w * .84, h);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fff8ea';
        ctx.fillText(tile.ch, x, baseline);
      }
      x += w;
    }
  }

  function render() {
    const { name, phase, duration, from, to } = steps[step];
    const t = elapsed / duration;
    const position = from + (to - from) * t * t * (3 - 2 * t);
    dot.style.left = position + '%';
    if (phase !== lastPhase) {
      lastPhase = phase;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === phase)));
      notes.forEach((note, i) => note.setAttribute('aria-hidden', String(i !== phase)));
    }
    const label = phase === 1 ? `The Station sees 1 unit, ${examples[round % examples.length].bytes} bytes`
      : name === 'rest' ? 'Confirmed' : name.startsWith('confirm') ? 'Confirming' : '';
    if (status.textContent !== label) {
      status.textContent = label;
      status.classList.toggle('confirmation', phase === 2);
    }
    drawLetters(name, phase, t);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    typeset();
    render();
  }

  let frame, previous;
  let hold = 1250;
  let onScreen = false;
  function tick(now) {
    const dt = Math.min(now - (previous ?? now), 80);
    previous = now;
    if (hold > 0) {
      hold -= dt;
      frame = requestAnimationFrame(tick);
      return;
    }
    elapsed += dt;
    if (elapsed >= steps[step].duration) {
      elapsed -= steps[step].duration;
      step = (step + 1) % steps.length;
      if (step === 0) {
        round++;
        typeset();
      }
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    previous = null;
    if (onScreen && !document.hidden && document.documentElement.dataset.motion !== 'paused') {
      frame = requestAnimationFrame(tick);
    }
  }

  function select(phase) {
    // Land on a readable frame even when playback is paused.
    [step, elapsed] = [[0, 1100], [2, 870], [5, 0]][phase];
    previous = null;
    hold = 0;
    render();
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = (index + delta + buttons.length) % buttons.length;
      buttons[next].focus();
      select(next);
    });
  });

  canvas.hidden = controls.hidden = false;
  resize();
  document.fonts.ready.then(resize);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateMotion();
  }).observe(panel);
  document.addEventListener('visibilitychange', updateMotion);
  document.addEventListener('cordinary:motion', updateMotion);
})();
