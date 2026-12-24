// Adapted directly from oohsome-site/oo.js (8ae5eee), lines 307–end.
// The stage keeps the original motion, layout data, dialogue and cast.
// The standalone draft uses embedded URLs and observes the site-wide pause control.
// The O's stage (13 Dec 2026): see STAGE in tools/build_site.py.
(() => {
  const S = document.querySelector('.ostage'); if (!S) return;
  const cv = S.querySelector('canvas'), cx = cv.getContext('2d'), say = S.querySelector('.p-say'), host = S.querySelector('.p-src');
  const M = JSON.parse(S.dataset.stage || '{}'), LINES = JSON.parse(S.dataset.lines || '{}'), CAST = Object.keys(M);
  if (!CAST.length) return;
  const RMq = () => paused;
  const R = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
  let W = 0, H = 0, dpr = 1, F = 0, cast = [], raf = 0, last = 0, vis = true, moving = false, videos = false, box = null;
  let px = null, pAt = -1e9, sLast = scrollY, sAt = 0, sV = 0, flingAt = 0;
  let nextGag = performance.now() + R(3000, 5000), nextSay = performance.now() + R(7000, 11000), sayC = null, sayEnd = 0;
  // The turn: a sheet of cut-out frames per character, front (0) to peering left (n - 1).
  const sheet = {};
  for (const c of CAST) { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (!raf) draw(); }; im.src = media(`assets/${c}-look.webp`); sheet[c] = im; }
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
    v.src = media(`clips/stage/${id}.mp4`); host.append(v); return v;
  }
  const canUseMp4 = !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') && (location.protocol !== 'file:' || typeof embedded !== 'undefined');
  let altOnly = !canUseMp4;
  const preload = () => { if (videos && !altOnly) for (const c of CAST) for (const g of Object.keys(M[c].gags)) gagVid(c, g); };
  const sc = ch => F / M[ch.c].fig, floorY = () => H - 6, ground = ch => ch.hy === 0 && ch.hv === 0;
  function build() {
    cast.forEach(endGag); hideSay();
    moving = !RMq(); videos = moving && !(navigator.connection && navigator.connection.saveData);
    if (videos && !altOnly && !gl0()) altOnly = true;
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
  const seen = (x) => { if(!moving||dialog.open)return;px = x; pAt = performance.now(); kick(); };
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
    if (altOnly) return;
    const v = gagVid(ch.c, ch.gag); try { v.pause(); v.currentTime = 0; } catch {}
  }
  // The same clips, pre-keyed for browsers without H.264 or WebGL.
  function useAlt(ch) {
    if (ch.mode !== 'gag' || ch.alt) return;
    if(ch.vid){ch.vid.onended=null;ch.vid.pause();ch.vid=null}
    const m=M[ch.c].gags[ch.gag], im=new Image();
    ch.alt=im;im.className='altAct';im.alt='';
    im.style.left=ch.x+'px';im.style.height=((m.rect[3]-m.rect[1])*sc(ch))+'px';
    im.style.bottom=(6-(m.rect[3]-m.feet[1])*sc(ch))+'px';
    im.src=media('anim/'+ch.c+'-'+ch.gag+'.webp');S.append(im);
    ch.gagEnd=performance.now()+4040
  }
  function startGag(ch) {
    if(altOnly){
      ch.mode='gag'; useAlt(ch);showSay(ch,(LINES[ch.c]||{})[ch.gag]);return
    }
    const v = gagVid(ch.c, ch.gag); ch.vid = v; ch.mode = 'gag'; ch.gagEnd = performance.now() + (M[ch.c].gags[ch.gag].dur + 2) * 1000;
    v.onended = () => endGag(ch);
    const p = v.play(); if (p && p.catch) p.catch(() => {if(ch.vid===v){altOnly=true;useAlt(ch)}});
    showSay(ch, (LINES[ch.c] || {})[ch.gag]);
  }
  function endGag(ch) {
    if(ch.alt){ch.alt.remove();ch.alt=null}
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
    if (ch.alt) return ch.alt.complete && ch.alt.naturalWidth>0;
    if(ch.vid && (ch.vid._bad || ch.vid.error || !G || performance.now()>ch.gagEnd-(M[ch.c].gags[ch.gag].dur+1)*1000 && (!ch.vid._ok||!ch.vid.currentTime))){altOnly=true;useAlt(ch);return false}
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
    raf = 0; if (!moving || !vis || document.hidden || dialog.open) { last = 0; return; }
    const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    step(dt, t); draw(); raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (moving && vis && !document.hidden && !dialog.open && !raf) raf = requestAnimationFrame(frame); };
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
    if (!moving) return;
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
  new MutationObserver(()=>{ if(moving===!paused)return; if(raf)cancelAnimationFrame(raf);raf=0;last=0;build() }).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{if(dialog.open){cast.forEach(endGag);hideSay()}else kick()}).observe(dialog,{attributes:true,attributeFilter:['open']});
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(S); else addEventListener('resize', size);
  size();
})();

