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
