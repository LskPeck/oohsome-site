(() => {
const { makeOo, ooIntro } = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.rm');
  const OUT = 'cubic-bezier(.2,.9,.1,1)', INOUT = 'cubic-bezier(.7,0,.2,1)', POP = 'cubic-bezier(.2,1.4,.3,1)';

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) { const v = String(attrs[k]); if (v.includes('var(')) e.style.setProperty(k, v); else e.setAttribute(k, v); }
    if (parent) parent.appendChild(e);
    e.style.transformBox = 'view-box'; e.style.transformOrigin = '0 0';
    return e;
  }

  // Build one Oo into a container. Returns an object with morph methods.
  function makeOo(host) {
    const uid = 'oo' + Math.random().toString(36).slice(2, 7);
    const svg = el('svg', { viewBox: '0 0 100 100', class: 'oo-svg', role: 'img', 'aria-label': 'Oohsome' }, host);
    const defs = el('defs', {}, svg);
    const g = el('radialGradient', { id: uid + 's', cx: '.35', cy: '.32', r: '.75' }, defs);
    el('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '.85' }, g);
    el('stop', { offset: '.28', 'stop-color': 'var(--on-acc)', 'stop-opacity': '0' }, g);
    el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '.35' }, g);
    const root = el('g', {}, svg);
    const disc = el('circle', { cx: 50, cy: 50, r: 50, fill: 'var(--acc)' }, root);
    const extras = el('g', {}, root);
    // heart tip, gift box, ribbon, magnifier handle, bridge
    const tip = el('rect', { x: 38, y: 43, width: 24, height: 24, fill: 'var(--on-acc)' }, extras);
    const box = el('rect', { x: 30, y: 49, width: 40, height: 28, rx: 2, fill: 'var(--on-acc)' }, extras);
    const rib = el('rect', { x: 47, y: 49, width: 6, height: 28, fill: 'var(--acc)' }, extras);
    const handle = el('line', { x1: 49, y1: 49, x2: 70, y2: 70, stroke: 'var(--on-acc)', 'stroke-width': 8, 'stroke-linecap': 'round' }, extras);
    const check = el('path', { d: 'M28 51 L43 66 L73 35', fill: 'none', stroke: 'var(--on-acc)', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extras);
    // The two letters are drawn like Anton's "Oo" (chosen 11 Dec 2026): a tall capital O and a shorter
    // lowercase o on one baseline, both stadium-shaped. Each letter has a round twin (ring, solid, shine)
    // that the morphs swap to when they need circles: love, gift and the search lens.
    const SW = 8, D = 25;
    const O = [[38, 50, 25, 46], [64, 56, 21, 34]].map(([cx, cy, w, h]) => {
      const grp = el('g', {}, root);
      const letter = el('rect', { x: cx - w / 2 + SW / 2, y: cy - h / 2 + SW / 2, width: w - SW, height: h - SW, rx: (w - SW) / 2, fill: 'none', stroke: 'var(--on-acc)', 'stroke-width': SW }, grp);
      const solid = el('circle', { cx, cy, r: D / 2, fill: 'var(--on-acc)' }, grp);
      const shine = el('circle', { cx, cy, r: D / 2, fill: `url(#${uid}s)` }, grp);
      const ring = el('circle', { cx, cy, r: D / 2 - 3.5, fill: 'none', stroke: 'var(--on-acc)', 'stroke-width': 7 }, grp);
      const pupil = el('ellipse', { cx, cy, rx: 2.3, ry: 3.4, fill: 'var(--on-acc)' }, grp);
      return { grp, letter, solid, shine, ring, pupil, cx, cy, w, h };
    });
    const all = [root, tip, box, rib, handle, check, ...O.flatMap(o => [o.grp, o.letter, o.solid, o.shine, o.ring, o.pupil])];
    function reset() {
      all.forEach(e => { e.getAnimations().forEach(a => a.cancel()); });
      [tip, box, rib].forEach(e => e.style.opacity = 0);
      handle.style.opacity = 0; check.style.opacity = 0;
      O.forEach(o => { o.letter.style.strokeDasharray = ''; o.letter.style.strokeDashoffset = ''; });
      O.forEach(o => { o.solid.style.opacity = 0; o.shine.style.opacity = 0; o.pupil.style.opacity = 0; o.ring.style.opacity = 0; o.letter.style.opacity = 1; });
    }
    reset();
    const A = (e, kf, d, o = {}) => { const p = e.animate(kf, { duration: d, easing: o.easing || INOUT, delay: o.delay || 0, fill: 'forwards', iterations: o.it || 1, direction: o.dir || 'normal' }).finished; p.catch(() => {}); return p; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const T = (x, y, s = 1, r = 0, sy) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s},${sy == null ? s : sy})`;
    // origin-aware transform: scale/rotate about a point (cx,cy)
    const TP = (cx, cy, x = 0, y = 0, s = 1, r = 0, sy) => `translate(${cx + x}px,${cy + y}px) rotate(${r}deg) scale(${s},${sy == null ? s : sy}) translate(${-cx}px,${-cy}px)`;
    const C = (o, x, y, s, r, sy) => TP(o.cx, o.cy, x, y, s, r, sy);   // about the letter's own centre
    const fade = (e, a, b, d = 300, delay = 0) => A(e, [{ opacity: a }, { opacity: b }], d, { delay, easing: 'linear' });
    // Letter to circle and back: the letter squeezes to the circle's size while the round ring takes over.
    const toRound = o => Promise.all([
      A(o.letter, [{ transform: C(o) }, { transform: C(o, 0, 0, D / o.w, 0, D / o.h) }], 240), fade(o.letter, 1, 0, 180, 60),
      A(o.ring, [{ transform: C(o, 0, 0, o.w / D, 0, o.h / D) }, { transform: C(o) }], 240), fade(o.ring, 0, 1, 160)]);
    const toLetter = o => Promise.all([
      A(o.ring, [{ transform: C(o) }, { transform: C(o, 0, 0, o.w / D, 0, o.h / D) }], 280, { easing: POP }), fade(o.ring, 1, 0, 180, 80),
      A(o.letter, [{ transform: C(o, 0, 0, D / o.w, 0, D / o.h) }, { transform: C(o) }], 280, { easing: POP }), fade(o.letter, 0, 1, 160)]);

    const M = {
      // 1. Blink: the letters squash shut and open.
      async blink() {
        await Promise.all(O.map(o => A(o.grp, [{ transform: C(o) }, { transform: C(o, 0, 0, 1, 0, .08), offset: .5 }, { transform: C(o) }], 320)));
      },
      // 2. Look: pupils appear in the counters and look around (thinking, "hmm").
      async look() {
        O.forEach(o => fade(o.pupil, 0, 1, 200));
        const path = [[0, 0], [-1.6, -3], [-1.6, -3], [1.6, -4], [1.6, -4], [0, 4], [0, 4], [0, 0]];
        await Promise.all(O.map(o => A(o.pupil, path.map(([x, y]) => ({ transform: T(x, y) })), 2200, { easing: 'ease-in-out' })));
        await M.blink();
        await Promise.all(O.map(o => fade(o.pupil, 1, 0, 200)));
      },
      // 3. Bounce (replaces the old shiny-sphere juggle, 11 Dec, the user's call): the letters stay flat outlines and take
      //    turns hopping with squash and stretch; on its last hop the little o does a flip.
      async bounce() {
        const [L, R] = O;
        const hop = (o, delay) => { const b = o.cy + o.h / 2; return A(o.grp, [
          { transform: TP(o.cx, b, 0, 0, 1, 0, 1) }, { transform: TP(o.cx, b, 0, 0, 1.14, 0, .84), offset: .12 },
          { transform: TP(o.cx, b, 0, -16, .94, 0, 1.08), offset: .5, easing: 'cubic-bezier(.3,0,.7,1)' },
          { transform: TP(o.cx, b, 0, 0, 1.16, 0, .82), offset: .88 }, { transform: TP(o.cx, b) }], 620, { delay, it: 3, easing: 'cubic-bezier(.3,0,.3,1)' }); };
        await Promise.all([hop(L, 0), hop(R, 310),
          A(R.letter, [{ transform: C(R) }, { transform: C(R, 0, 0, 1, 360) }], 460, { delay: 1620, easing: INOUT })]);
      },
      // 3b. Tick: each letter's outline drains and refills like a gauge, then the pair folds into a bold tick ("picked for them").
      async tick() {
        O.forEach(o => { o.letter.setAttribute('pathLength', 100); o.letter.style.strokeDasharray = 100; o.letter.style.strokeDashoffset = 0; });
        await Promise.all(O.map((o, i) => A(o.letter, [{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], 380, { delay: i * 90, easing: 'cubic-bezier(.7,0,.9,.6)' })));
        await Promise.all(O.map((o, i) => A(o.letter, [{ strokeDashoffset: -100 }, { strokeDashoffset: 0 }], 620, { delay: i * 160, easing: OUT })));
        await wait(120);
        check.style.strokeDasharray = 70; check.style.strokeDashoffset = 70;
        await Promise.all([
          ...O.map(o => A(o.grp, [{ transform: C(o) }, { transform: C(o, (50 - o.cx) * .6, (52 - o.cy) * .6, .25) }], 360, { easing: INOUT })),
          ...O.map(o => fade(o.grp, 1, 0, 200, 160)),
          fade(check, 0, 1, 60, 240),
          A(check, [{ strokeDashoffset: 70 }, { strokeDashoffset: 0 }], 380, { delay: 240, easing: OUT }),
          A(root, [{ transform: TP(50, 50) }, { transform: TP(50, 50, 0, 0, 1.08) }, { transform: TP(50, 50) }], 420, { delay: 520, easing: POP })
        ]);
        await wait(900);
        await Promise.all([
          fade(check, 1, 0, 200),
          ...O.map(o => A(o.grp, [{ transform: C(o, 0, 0, .3) }, { transform: C(o) }], 420, { delay: 120, easing: POP })),
          ...O.map(o => fade(o.grp, 0, 1, 160, 120))
        ]);
      },
      // 4. Search: the capital O rounds into a lens, the little o drains into the handle.
      async search() {
        const [L, R] = O;
        handle.style.strokeDasharray = 30; handle.style.strokeDashoffset = 30;
        await toRound(L);
        await Promise.all([
          A(L.grp, [{ transform: C(L) }, { transform: C(L, 4, -7, 1.45) }], 620, { easing: OUT }),
          A(R.grp, [{ transform: C(R) }, { transform: C(R, -1, 6, .2) }], 520),
          fade(R.grp, 1, 0, 400, 150), fade(handle, 0, 1, 120, 300),
          A(handle, [{ strokeDashoffset: 30 }, { strokeDashoffset: 0 }], 420, { delay: 300, easing: OUT })
        ]);
        await A(L.grp, [{ transform: C(L, 4, -7, 1.45) }, { transform: C(L, 0, -9, 1.45, -8) }, { transform: C(L, 6, -5, 1.45, 6) }, { transform: C(L, 4, -7, 1.45) }], 1100, { easing: 'ease-in-out' });
        await Promise.all([
          A(L.grp, [{ transform: C(L, 4, -7, 1.45) }, { transform: C(L) }], 520),
          A(handle, [{ strokeDashoffset: 0 }, { strokeDashoffset: 30 }], 300), fade(handle, 1, 0, 120, 260),
          A(R.grp, [{ transform: C(R, -1, 6, .2) }, { transform: C(R) }], 520, { delay: 150, easing: POP }), fade(R.grp, 0, 1, 250, 150)
        ]);
        await toLetter(L);
      },
      // 5. Love: the letters round and fill, slide together and a point grows beneath them: a heart. It beats twice.
      async love() {
        const [L, R] = O;
        const Lh = C(L, 3.5, -3.5), Rh = C(R, -5.5, -9.5);
        await Promise.all(O.map(toRound));
        await Promise.all([
          ...O.map(o => fade(o.solid, 0, 1, 250)), ...O.map(o => fade(o.ring, 1, 0, 250)),
          A(L.grp, [{ transform: C(L) }, { transform: Lh }], 480, { easing: OUT }),
          A(R.grp, [{ transform: C(R) }, { transform: Rh }], 480, { easing: OUT }),
          fade(tip, 0, 1, 1, 200),
          A(tip, [{ transform: TP(50, 55, 0, 0, 0, 45) }, { transform: TP(50, 55, 0, 0, 1, 45) }], 420, { delay: 200, easing: POP })
        ]);
        const beat = (e, base) => A(e, [{ transform: base }, { transform: 'translate(50px,52px) scale(1.14) translate(-50px,-52px) ' + base, offset: .3 }, { transform: base }], 520, { it: 2, easing: 'ease-in-out' });
        await Promise.all([beat(tip, TP(50, 55, 0, 0, 1, 45)), beat(L.grp, Lh), beat(R.grp, Rh)]);
        await Promise.all([
          A(tip, [{ transform: TP(50, 55, 0, 0, 1, 45) }, { transform: TP(50, 55, 0, 0, 0, 45) }], 300),
          A(L.grp, [{ transform: Lh }, { transform: C(L) }], 480, { delay: 120, easing: POP }),
          A(R.grp, [{ transform: Rh }, { transform: C(R) }], 480, { delay: 120, easing: POP }),
          ...O.map(o => fade(o.solid, 1, 0, 250, 250)), ...O.map(o => fade(o.ring, 0, 1, 250, 250))
        ]);
        await Promise.all(O.map(toLetter));
      },
      // 6. Gift: the letters round, tilt into the two loops of a bow and a box rises under them.
      async gift() {
        const [L, R] = O;
        const Lb = C(L, 3, -14, .78, -28, .62), Rb = C(R, -5, -20, .78, 28, .62);
        await Promise.all(O.map(toRound));
        await Promise.all([
          A(L.grp, [{ transform: C(L) }, { transform: Lb }], 520, { easing: OUT }),
          A(R.grp, [{ transform: C(R) }, { transform: Rb }], 520, { easing: OUT }),
          fade(box, 0, 1, 1, 180), fade(rib, 0, 1, 1, 180),
          A(box, [{ transform: TP(50, 77, 0, 0, 1, 0, 0) }, { transform: TP(50, 77) }], 460, { delay: 180, easing: POP }),
          A(rib, [{ transform: TP(50, 77, 0, 0, 1, 0, 0) }, { transform: TP(50, 77) }], 460, { delay: 260, easing: POP })
        ]);
        await A(root, [{ transform: 'none' }, { transform: TP(50, 80, 0, 0, 1, -6) }, { transform: TP(50, 80, 0, 0, 1, 6) }, { transform: 'none' }], 700, { easing: 'ease-in-out' });
        await Promise.all([
          A(box, [{ transform: TP(50, 77) }, { transform: TP(50, 77, 0, 0, 1, 0, 0) }], 320), A(rib, [{ transform: TP(50, 77) }, { transform: TP(50, 77, 0, 0, 1, 0, 0) }], 320),
          A(L.grp, [{ transform: Lb }, { transform: C(L) }], 480, { delay: 160, easing: POP }),
          A(R.grp, [{ transform: Rb }, { transform: C(R) }], 480, { delay: 160, easing: POP })
        ]);
        root.getAnimations().forEach(a => a.cancel());
        await Promise.all(O.map(toLetter));
      },
      // 7. Ooh: the little o slides into the capital O and they merge into one big O, which swells, then they split again.
      async ooh() {
        const [L, R] = O;
        const k = 1.5, Lm = C(L, 12, 0, k), Rm = C(R, -14, -6, k * L.w / R.w, 0, k * L.h / R.h);
        await Promise.all([
          A(L.grp, [{ transform: C(L) }, { transform: Lm }], 560, { easing: OUT }),
          A(R.grp, [{ transform: C(R) }, { transform: Rm }], 560, { easing: OUT }), fade(R.grp, 1, 0, 200, 360)
        ]);
        await A(L.grp, [{ transform: Lm }, { transform: C(L, 12, 0, k * 1.12) }, { transform: Lm }], 500, { it: 2, easing: 'ease-in-out' });
        await Promise.all([
          A(L.grp, [{ transform: Lm }, { transform: C(L) }], 560, { easing: POP }),
          A(R.grp, [{ transform: Rm }, { transform: C(R) }], 560, { easing: POP }), fade(R.grp, 0, 1, 200)
        ]);
      }
    };
    let run = 0;
    async function play(name) {
      if (RM()) {
        await A(root, [{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }], 600, { easing: 'linear' });
        return;
      }
      if (name === 'sphere') name = 'bounce';   // old name, kept so existing call sites still work
      const id = ++run; reset();
      try { await M[name](); } catch (e) { /* interrupted by a newer morph */ }
      if (id === run) reset();
    }
    return { play, names: Object.keys(M), svg, reset };
  }

  // Intro: the word OOHSOME collapses into the two O's, which shrink into the disc in the top-left corner.
  async function ooIntro(stage, logo) {
    const word = stage.querySelector('.iw'), L = [...word.children];
    if (RM()) { await stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished; stage.style.display = 'none'; logo.style.opacity = 1; return; }
    logo.style.opacity = 0;
    const keep = [0, 1];
    // 1. H S O M E fold away into the second O, last letter first.
    await Promise.all(L.map((s, i) => keep.includes(i) ? null : s.animate([{ maxWidth: '1.2em', opacity: 1, transform: 'none' }, { maxWidth: '0em', opacity: 0, transform: 'translateX(-.4em) scale(.3)' }], { duration: 520, delay: (L.length - i) * 55, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished));
    // second O drops to a lowercase o
    await L[1].animate([{ transform: 'none' }, { transform: 'scale(.74)' }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.3,1)', fill: 'forwards' }).finished;
    // 2. Fly the pair to the logo and grow the disc behind.
    const pr = stage.getBoundingClientRect(), wr = word.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    const s = (lr.height * .5) / wr.height;
    const dx = (lr.left + lr.width / 2) - (wr.left + wr.width / 2), dy = (lr.top + lr.height / 2) - (wr.top + wr.height / 2);
    const disc = stage.querySelector('.idisc');
    disc.style.left = (lr.left - pr.left) + 'px'; disc.style.top = (lr.top - pr.top) + 'px'; disc.style.width = disc.style.height = lr.width + 'px';
    await Promise.all([
      word.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished,
      disc.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 420, delay: 420, easing: 'cubic-bezier(.2,1.4,.3,1)', fill: 'forwards' }).finished,
      stage.animate([{ backgroundColor: getComputedStyle(stage).backgroundColor }, { backgroundColor: 'transparent' }], { duration: 400, delay: 500, fill: 'forwards' }).finished
    ]);
    logo.style.opacity = 1;
    stage.style.display = 'none';
  }
  return { makeOo, ooIntro };
})();
// Site glue (11 Dec 2026): the same Oo as the app (engine copied from web/index.template.html at build time).
const RMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ctls = new WeakMap();
const ctl = h => {
  let c = ctls.get(h); if (c) return c;
  c = makeOo(h); c.svg.removeAttribute('role'); c.svg.removeAttribute('aria-label'); c.svg.setAttribute('aria-hidden', 'true');
  const p = c.play; c.busy = false; c.next = performance.now() + 1200 + Math.random() * 2500;
  c.play = n => { c.busy = true; return p(n).finally(() => { c.busy = false; }); };
  ctls.set(h, c); return c;
};
const hosts = [...document.querySelectorAll('.ooc')]; hosts.forEach(ctl);
// The hero Oo runs a show reel of every morph; the step Oo plays the morph of the step in view; any other Oo blinks now and then.
const REEL = ['look', 'love', 'bounce', 'gift', 'search', 'tick', 'ooh', 'blink'];
setInterval(() => {
  if (document.hidden || RMq()) return; const now = performance.now();
  for (const h of hosts) {
    const c = ctl(h); if (c.busy || now < c.next) continue;
    const r = h.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
    if (h.dataset.reel) { c.k = (c.k || 0) + 1; c.next = now + 900; c.play(REEL[(c.k - 1) % REEL.length]); }
    else if (h.dataset.cur) { c.next = now + 1800; c.play(h.dataset.cur); }
    else { c.next = now + 4000 + Math.random() * 5000; c.play('blink'); }
  }
}, 300);
// Tap an Oo (not the header logo, which is a link) and it acts.
const TAPS = ['love', 'tick', 'ooh', 'gift', 'bounce'];
document.addEventListener('click', e => {
  const h = e.target.closest && e.target.closest('.ooc'); if (!h || h.closest('a')) return;
  const c = ctl(h); if (c.busy) return; c.t = (c.t || 0) + 1; c.next = performance.now() + 2500; c.play(TAPS[(c.t - 1) % TAPS.length]);
});
// How it works: the step nearest the middle of the screen lights up and the sticky Oo plays its morph.
const steps = [...document.querySelectorAll('.step')], stepOo = document.querySelector('.how-oo .ooc');
if (steps.length && stepOo) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    steps.forEach(s => s.classList.toggle('on', s === en.target));
    const m = en.target.dataset.m; if (stepOo.dataset.cur !== m) { stepOo.dataset.cur = m; if (!RMq()) ctl(stepOo).play(m); }
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
}
if (!RMq()) {
  // Reveals: sections and cards rise in, headings come up out of a mask.
  document.documentElement.classList.add('js');
  const rv = [];
  document.querySelectorAll('main section h2, .grid, .cards, .who, .why, .app').forEach(el => {
    if (el.matches('.grid,.cards,.who')) [...el.children].forEach((ch, i) => { ch.style.setProperty('--d', (i % 6) * 0.06 + 's'); rv.push(ch); });
    else rv.push(el);
  });
  const ro = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('rv', 'in'); else { el.classList.add('rv'); ro.observe(el); } });
  // Page wipe: an accent disc grows from where you tapped, and on the next page it shrinks into the headline.
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault();
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
    const d = document.createElement('i'); d.className = 'wipe'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, { left: x - R + 'px', top: y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
    document.body.append(d);
    d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 460, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished
      .then(() => { try { sessionStorage.oowipe = 1; } catch (err) {} location.href = a.href; });
  });
}
if (document.documentElement.classList.contains('wipein')) {
  try { sessionStorage.removeItem('oowipe'); } catch (err) {}
  const cx = innerWidth / 2, cy = innerHeight / 2, R = Math.hypot(innerWidth, innerHeight) / 2 + 4;
  const d = document.createElement('i'); d.className = 'wipe'; d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, { left: cx - R + 'px', top: cy - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
  document.body.append(d); document.documentElement.classList.remove('wipein');
  const h = document.querySelector('h1'), r = h && h.getBoundingClientRect(), t = r && r.width ? { x: r.left + 12, y: r.top + Math.min(r.height / 2, 60) } : { x: 40, y: 36 };
  d.animate([{ transform: 'none' }, { transform: `translate(${t.x - cx}px,${t.y - cy}px) scale(0)` }], { duration: 600, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.then(() => d.remove());
}
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.wipe').forEach(x => x.remove()); });
})();

// The O's stage (13 Dec 2026): see STAGE in tools/build_site.py.
(() => {
  const S = document.querySelector('.ostage'); if (!S) return;
  const cv = S.querySelector('canvas'), cx = cv.getContext('2d'), say = S.querySelector('.p-say'), host = S.querySelector('.p-src');
  const M = JSON.parse(S.dataset.stage || '{}'), LINES = JSON.parse(S.dataset.lines || '{}'), CAST = Object.keys(M);
  if (!CAST.length) return;
  const RMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
  let W = 0, H = 0, dpr = 1, F = 0, cast = [], raf = 0, last = 0, vis = true, moving = false, videos = false, box = null;
  let px = null, pAt = -1e9, sLast = scrollY, sAt = 0, sV = 0, flingAt = 0;
  let nextGag = performance.now() + R(3000, 5000), nextSay = performance.now() + R(7000, 11000), sayC = null, sayEnd = 0;
  // The turn: a sheet of cut-out frames per character, front (0) to peering left (n - 1).
  const sheet = {};
  for (const c of CAST) { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (!raf) draw(); }; im.src = `/clips/stage/${c}-look.webp`; sheet[c] = im; }
  // Cutting out the green of a gag clip: one shared WebGL canvas. How green a pixel is decides how see-through it is, and what
  // is left of the figure's own colour is worked back out, so there is no green fringe (the app's Movies block does the same).
  let G = null;
  function gl0() {
    if (G !== null) return G;
    try {
      const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
      if (!gl) return (G = false);
      const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw 0; return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec3 k;uniform float s;void main(){vec3 c=texture2D(t,u).rgb;float g=c.g-max(c.r,c.b);if(g<=.04){gl_FragColor=vec4(c,1.);return;}float a=1.-clamp((g-.04)/s,0.,1.);if(a<=.02){gl_FragColor=vec4(0.);return;}gl_FragColor=vec4(clamp((c-(1.-a)*k)/a,0.,1.)*a,a);}'));
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0; gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [n, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, val);
      gl.clearColor(0, 0, 0, 0);
      c.addEventListener('webglcontextlost', ev => { ev.preventDefault(); G = false; });
      return (G = { c, gl, k: gl.getUniformLocation(pr, 'k'), s: gl.getUniformLocation(pr, 's') });
    } catch { return (G = false); }
  }
  function keyOf(v) {      // the green to cut out: the greenest corner of the clip
    const c = keyOf.c || (keyOf.c = document.createElement('canvas')); c.width = 32; c.height = 18;
    const x = c.getContext('2d', { willReadFrequently: true });
    let d; try { x.drawImage(v, 0, 0, 32, 18); d = x.getImageData(0, 0, 32, 18).data; } catch { v._bad = true; return false; }
    let best = [0, 160, 60], g = 60;
    for (const p of [0, 31, 17 * 32, 18 * 32 - 1, 16]) { const i = p * 4, gg = d[i + 1] - Math.max(d[i], d[i + 2]); if (gg > g) { g = gg; best = [d[i], d[i + 1], d[i + 2]]; } }
    v._k = best; return true;
  }
  function keyed(v, w, h) {   // this frame of the clip, green taken out, in the top-left w × h of the shared canvas
    const g = gl0(); if (!g || (!v._k && !keyOf(v))) return false;
    const gl = g.gl;
    if (g.c.width < w || g.c.height < h) { g.c.width = Math.max(g.c.width, w); g.c.height = Math.max(g.c.height, h); }
    gl.viewport(0, g.c.height - h, w, h);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); } catch { v._bad = true; return false; }
    const [kr, kg, kb] = v._k; gl.uniform3f(g.k, kr / 255, kg / 255, kb / 255); gl.uniform1f(g.s, Math.max(20, kg - Math.max(kr, kb) - 30) / 255);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }
  // The gag clips: muted, tucked under the floor stripe (in view, so phones keep playing them), fetched once the page is idle.
  const vids = {};
  function gagVid(c, g) {
    const id = c + '-' + g; let v = vids[id]; if (v) return v;
    v = vids[id] = document.createElement('video'); v.muted = v.defaultMuted = true; v.playsInline = true; v.loop = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.tabIndex = -1; v._ok = false;
    v.addEventListener('loadeddata', () => { v._ok = true; });
    v.src = `/clips/stage/${id}.mp4`; host.append(v); return v;
  }
  const preload = () => { if (videos) for (const c of CAST) for (const g of Object.keys(M[c].gags)) gagVid(c, g); };
  const sc = ch => F / M[ch.c].fig, floorY = () => H - 6, ground = ch => ch.hy === 0 && ch.hv === 0;
  function build() {
    cast.forEach(endGag); hideSay();
    moving = !RMq(); videos = moving && !!gl0() && !(navigator.connection && navigator.connection.saveData);
    F = H * .54;
    const n = cl(Math.round(W / (H * 1.5)), 2, 6), seg = W / n, now = performance.now();
    cast = [];
    for (let i = 0; i < n; i++) cast.push({ c: CAST[i % CAST.length], lo: i * seg + F * .45, hi: (i + 1) * seg - F * .45, x: (i + .5 + R(-.1, .1)) * seg,
      v: 0, vv: 0, tv: 0, wt: 0, wAt: now + R(400, 2400), hy: 0, hv: 0, vx: 0, tx: null, hopNext: 0, sq: 1, sqv: 0, tilt: 0, tiltv: 0, bounceAt: 0,
      ph: R(0, 6), mode: 'look', gag: null, gi: Math.floor(R(0, 2)), vid: null, gagEnd: 0, hopAt: now + R(7000, 15000) });
    if (videos) setTimeout(preload, 1200);
    draw(); kick();
  }
  // Where people are: the mouse, a finger (while it scrolls, too), and how fast the page is moving.
  const seen = (x) => { px = x; pAt = performance.now(); kick(); };
  addEventListener('pointermove', ev => seen(ev.clientX), { passive: true });
  addEventListener('pointerdown', ev => seen(ev.clientX), { passive: true });
  addEventListener('touchstart', ev => { const t = ev.touches[0]; if (t) seen(t.clientX); }, { passive: true });
  addEventListener('touchmove', ev => { const t = ev.touches[0]; if (t) seen(t.clientX); }, { passive: true });
  document.addEventListener('mouseout', ev => { if (!ev.relatedTarget) pAt = Math.min(pAt, performance.now() - 3500); }, { passive: true });
  addEventListener('scroll', () => {
    const now = performance.now(), dt = Math.max(16, now - sAt);
    sV = sV * .5 + .5 * (scrollY - sLast) / dt * 1000; sLast = scrollY; sAt = now;
    if (Math.abs(sV) > 2200 && now > flingAt) { flingAt = now + 1100; cast.forEach((ch, i) => { ch.bounceAt = now + i * 70; }); }
    kick();
  }, { passive: true });
  function hopToward(ch) {   // one ballistic hop, up to about a body width, towards ch.tx
    const T = .42, d = cl(ch.tx - ch.x, -F * 1.25, F * 1.25);
    ch.hv = -H * 9 * T / 2; ch.vx = d / T; ch.sqv += 2.4;
  }
  function queueGag(ch) {
    const gs = Object.keys(M[ch.c].gags); if (!gs.length) return;
    ch.gag = gs[ch.gi++ % gs.length]; ch.mode = 'wait'; ch.tx = null; ch.gagEnd = performance.now() + 2500;
    const v = gagVid(ch.c, ch.gag); try { v.pause(); v.currentTime = 0; } catch {}
  }
  function startGag(ch) {
    const v = gagVid(ch.c, ch.gag); ch.vid = v; ch.mode = 'gag'; ch.gagEnd = performance.now() + (M[ch.c].gags[ch.gag].dur + 2) * 1000;
    v.onended = () => endGag(ch);
    const p = v.play(); if (p && p.catch) p.catch(() => endGag(ch));
    showSay(ch, (LINES[ch.c] || {})[ch.gag]);
  }
  function endGag(ch) {
    if (ch.vid) { ch.vid.onended = null; ch.vid.pause(); }
    ch.vid = null; if (ch.mode !== 'look') { ch.mode = 'look'; ch.v = ch.vv = 0; }
    nextGag = Math.max(nextGag, performance.now() + 5000);
  }
  function step(dt, now) {
    box = cv.getBoundingClientRect();
    const active = px !== null && now - pAt < 4500, g = H * 9;
    sV *= Math.exp(-dt * (now - sAt > 150 ? 8 : 3));
    for (const ch of cast) {
      // Where to look: where it's hopping to; else the pointer; else, left alone, it glances about.
      if (ch.mode === 'look') {
        if (ch.tx !== null) ch.tv = Math.sign(ch.tx - ch.x) * .8;
        else if (active) { const dx = px - box.left - ch.x; ch.tv = Math.sign(dx) * cl((Math.abs(dx) - F * .2) / Math.max(W * .2, F * 1.6), 0, 1); }
        else { if (now > ch.wAt) { ch.wt = pick([-1, -.6, 0, 0, .6, 1]); ch.wAt = now + R(1600, 4200); } ch.tv = ch.wt; }
      } else ch.tv = 0;
      const k = 70; ch.vv += (k * (ch.tv - ch.v) - 2 * Math.sqrt(k) * ch.vv) * dt; ch.v = cl(ch.v + ch.vv * dt, -1, 1);
      // Hops
      if (ch.bounceAt && now > ch.bounceAt) { ch.bounceAt = 0; if (ground(ch) && ch.mode === 'look') { ch.hv = -H * 1.5; ch.sqv += 1.6; } }
      if (ch.hy < 0 || ch.hv < 0) {
        ch.hv += g * dt; ch.hy += ch.hv * dt; ch.x += ch.vx * dt;
        if (ch.hy >= 0) {
          ch.hy = 0; ch.hv = 0; ch.vx = 0; ch.sqv -= 3.4;
          if (ch.tx !== null) { if (Math.abs(ch.tx - ch.x) < F * .1) ch.tx = null; else ch.hopNext = now + 110; }
        }
      }
      if (ch.mode === 'look' && ch.tx !== null && ground(ch) && now > ch.hopNext && Math.abs(ch.v - ch.tv) < .3) hopToward(ch);
      if (ch.mode === 'look' && ch.tx === null && !active && now > ch.hopAt) { ch.tx = R(ch.lo, ch.hi); ch.hopAt = now + R(9000, 17000); }
      // Squash and stretch (a little wobbly), and a lean towards where it looks or flies
      const sqT = ch.mode === 'gag' ? 1 : 1 + cl(sV / 15000, -.07, .07) + (ch.hv < 0 ? .07 : 0);
      ch.sqv += (240 * (sqT - ch.sq) - 2 * .32 * Math.sqrt(240) * ch.sqv) * dt; ch.sq = cl(ch.sq + ch.sqv * dt, .7, 1.3);
      const tT = ch.mode === 'gag' ? 0 : ch.v * .055 + cl(ch.vx / (H * 9), -.1, .1);
      ch.tiltv += (110 * (tT - ch.tilt) - 2 * .55 * Math.sqrt(110) * ch.tiltv) * dt; ch.tilt += ch.tiltv * dt;
      // A gag waits until it faces front with its feet down
      if (ch.mode === 'wait' && Math.abs(ch.v) < .04 && ground(ch)) startGag(ch);
      if (ch.mode !== 'look' && now > ch.gagEnd) endGag(ch);
    }
    if (videos && now > nextGag) {
      nextGag = now + R(8000, 14000);
      if (!cast.some(c => c.mode !== 'look')) queueGag(pick(cast.filter(c => c.tx === null).length ? cast.filter(c => c.tx === null) : cast));
    }
    if (sayC) { if (now > sayEnd) hideSay(); else placeSay(); }
    else if (now > nextSay) { nextSay = now + R(11000, 18000); const c = cast.filter(c => c.mode === 'look'); if (c.length) showSay(pick(c), pick(LINES.any || [''])); }
  }
  function showSay(ch, t) {
    if (!t) return;
    sayC = ch; sayEnd = performance.now() + 3400; say.textContent = t; say.classList.remove('on'); placeSay(); void say.offsetWidth; say.classList.add('on');
    nextSay = Math.max(nextSay, performance.now() + 9000);
  }
  function hideSay() { say.classList.remove('on'); sayC = null; }
  function placeSay() {
    const ch = sayC, bw = say.offsetWidth, bh = say.offsetHeight, left = cl(ch.x - bw / 2, 6, W - bw - 6);
    say.style.left = left + 'px'; say.style.top = Math.max(4, floorY() + Math.min(0, ch.hy) - F * 1.12 - bh) + 'px';
    say.style.setProperty('--tx', cl(ch.x - left, 14, bw - 14) + 'px');
  }
  function drawGag(ch, s) {
    const v = ch.vid, m = M[ch.c].gags[ch.gag];
    if (!v || !v._ok || v._bad || v.readyState < 2 || v.seeking || !(v.currentTime > 0)) return false;
    const r = m.rect, dw = (r[2] - r[0]) * s, dh = (r[3] - r[1]) * s;
    const kw = Math.min(v.videoWidth, Math.round(dw * dpr * 1.5)), kh = Math.round(kw * v.videoHeight / v.videoWidth);
    if (!kw || !keyed(v, kw, kh)) return false;
    cx.drawImage(G.c, 0, 0, kw, kh, -(m.feet[0] - r[0]) * s, -(m.feet[1] - r[1]) * s, dw, dh);
    return true;
  }
  function draw() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
    const t = performance.now() / 1000, Y = floorY();
    for (const ch of cast) {
      const m = M[ch.c], s = sc(ch), L = m.look, im = sheet[ch.c];
      if (ch.mode !== 'gag') {   // a soft shadow that shrinks as it leaves the ground
        const k = cl(1 + ch.hy / (H * .45), .35, 1);
        cx.fillStyle = 'rgba(90,20,0,.2)'; cx.beginPath(); cx.ellipse(ch.x, Y + 1, F * .32 * k, F * .055 * k, 0, 0, 7); cx.fill();
      }
      cx.save(); cx.translate(ch.x, Y + ch.hy); cx.rotate(ch.tilt);
      if (ch.mode === 'gag' && drawGag(ch, s)) { cx.restore(); continue; }
      const breathe = moving ? 1 + .012 * Math.sin(t * 2.3 + ch.ph) : 1, sy = ch.sq * breathe, sx = 1 + (1 - ch.sq) * .6;
      const i = Math.round(Math.abs(ch.v) * (L.n - 1));
      cx.scale(ch.v > 0 ? -sx : sx, sy);
      if (im.complete && im.naturalWidth) cx.drawImage(im, (i % L.cols) * L.cw, Math.floor(i / L.cols) * L.ch, L.cw, L.ch,
        -(m.feet[0] - L.rect[0]) * s, -(m.feet[1] - L.rect[1]) * s, (L.rect[2] - L.rect[0]) * s, (L.rect[3] - L.rect[1]) * s);
      cx.restore();
    }
  }
  function frame(t) {
    raf = 0; if (!moving || !vis || document.hidden) { last = 0; return; }
    const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    step(dt, t); draw(); raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (moving && vis && !document.hidden && !raf) raf = requestAnimationFrame(frame); };
  function size() {
    const w = S.clientWidth, h = S.clientHeight; if (!w || !h) return;
    const d = Math.min(2, window.devicePixelRatio || 1), again = !cast.length || Math.abs(w - W) > 40 || h !== H;
    W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (again) build(); else draw();
  }
  // Tap one: its gag and its line. Tap the strip: the nearest hops over to see.
  cv.addEventListener('pointerdown', ev => {
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    const hit = cast.find(ch => Math.abs(x - ch.x) < F * .45 && y > floorY() + ch.hy - F * 1.1);
    if (!moving) { if (hit) showSay(hit, pick(Object.values(LINES[hit.c] || {}).concat(LINES.any || []))); return; }
    if (hit) {
      if (hit.mode !== 'look') return;
      if (videos) queueGag(hit); else { hit.hv = -H * 2; hit.sqv += 2.4; showSay(hit, pick(LINES.any || [''])); }
    } else {
      const free = cast.filter(c => c.mode === 'look'); if (!free.length) return;
      const near = free.reduce((a, c) => Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a);
      near.tx = cl(x, near.lo, near.hi); near.hopAt = performance.now() + R(9000, 17000);
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cast.forEach(endGag); kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (!vis) cast.forEach(endGag); kick(); }).observe(S);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', build);
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(S); else addEventListener('resize', size);
  size();
})();
