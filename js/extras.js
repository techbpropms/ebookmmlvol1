/* Behind the WHEEL: living cover, moving numbers, sketches, then and now, text view */
{
  const B = window.BTW, D = document, R = D.documentElement;
  const $ = s => D.querySelector(s);
  const mm = matchMedia('(prefers-reduced-motion: reduce)');
  const st = {get(k, d) { try { const v = localStorage.getItem('btw:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('btw:' + k, JSON.stringify(v)); } catch (e) {} }};
  const pdf = !!window.__PDF, pages = B.pages, N = pages.length;
  let motion = st.get('motion', true);
  const live = () => motion && !mm.matches && !pdf;
  const vis = () => { const p = B.pf; if (!p) return []; const i = p.getCurrentPageIndex(); if (p.getOrientation() !== 'landscape' || i === 0 || i === N - 1) return [i]; const l = i % 2 ? i : i - 1; return [l, l + 1].filter(x => x < N); };
  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';

  /* ---- living cover ---- */
  const cv = $('.pg.cv'), photo = cv.querySelector(':scope > img');
  let gl = null, draw = null, raf = 0, t0 = 0, tl = 0;
  const VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform float t;uniform sampler2D a,m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.52+n(p*2.03+7.)*.27+n(p*4.1+3.)*.14+n(p*8.2)*.07;}
void main(){vec4 k=texture(m,u);
float g=.55+.45*sin(t*.35+u.x*2.5);
vec2 d=vec2(sin(t*1.3+u.y*17.+u.x*8.)+.5*sin(t*2.3+u.x*34.+u.y*9.),.55*cos(t*1.1+u.x*15.+u.y*6.))*.0024*g*k.r;
vec3 c=texture(a,u+d).rgb;
c*=1.+.07*(fb(u*1.6+vec2(t*.03,0.))-.5);
float f=fb(vec2(u.x*2.1-t*.028,u.y*5.5+t*.006));
c=mix(c,vec3(.9,.93,.96),smoothstep(.3,.62,f)*k.g*.92);
o=vec4(c,1.);}`;
  const setup = () => {
    if (gl !== null) return;
    gl = false;
    try {
      const c = D.createElement('canvas'); c.className = 'lv'; c.setAttribute('aria-hidden', 'true');
      const W = Math.min(900, Math.round(photo.naturalWidth)), H = Math.round(W * photo.naturalHeight / photo.naturalWidth);
      c.width = W; c.height = H;
      const g = c.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'low-power'}); if (!g) return;
      const src = D.createElement('canvas'); src.width = W; src.height = H; const sx = src.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(photo, 0, 0, W, H);
      /* what may move: green leaves (red), and where the mist sits (green). The man, road and rail stay still */
      const mw = 144, mh = 192, mc = D.createElement('canvas'); mc.width = mw; mc.height = mh; const mx = mc.getContext('2d', {willReadFrequently: true}); mx.drawImage(photo, 0, 0, mw, mh);
      const im = mx.getImageData(0, 0, mw, mh), q = im.data, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        const i = (y * mw + x) * 4, X = x / mw, Y = y / mh, G = q[i + 1] - (q[i] + q[i + 2]) / 2;
        const man = ss(.27, .32, X) * (1 - ss(.53, .58, X)) * ss(.42, .46, Y);
        const mist = ss(.3, .6, X) * ss(.12, .24, Y) * (1 - ss(.46, .62, Y));
        q[i] = 255 * ss(6, 34, G) * (1 - man) * (1 - .8 * ss(.66, .74, Y)); q[i + 1] = 255 * mist * (1 - man); q[i + 2] = 0; q[i + 3] = 255; }
      mx.putImageData(im, 0, 0);
      const b = D.createElement('canvas'); b.width = mw; b.height = mh; const bx = b.getContext('2d'); bx.filter = 'blur(2px)'; bx.drawImage(mc, 0, 0);
      const sh = (ty, s) => { const x = g.createShader(ty); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
      [src, b].forEach((s, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s);
        for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); });
      g.uniform1i(g.getUniformLocation(pr, 'a'), 0); g.uniform1i(g.getUniformLocation(pr, 'm'), 1);
      const ut = g.getUniformLocation(pr, 't');
      draw = s => { g.viewport(0, 0, W, H); g.uniform1f(ut, s); g.drawArrays(g.TRIANGLES, 0, 3); };
      c.addEventListener('webglcontextlost', () => { draw = null; c.remove(); });
      photo.after(c); gl = c;
    } catch (e) { gl = false; draw = null; }
  };
  /* a shower of leaves: three depths, each leaf with its own path */
  const lvs = D.createElement('div'); lvs.className = 'lvs'; lvs.setAttribute('aria-hidden', 'true');
  { const C = ['#c9a93c', '#b5a33c', '#8fa042', '#d08a2e', '#7f9a3e', '#c4662b', '#dcc35a'], P = ['M3 21C3 10 9 4 21 3c0 11-5 17-14 16.500z', 'M4 20C2 12 8 5 20 4c1 8-4 15-12 15z', 'M4 21C5 13 10 7 21 3c-1 10-7 16-15 16z'];
    let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, bt = (a, b) => a + rnd() * (b - a), n = 46; let o = '';
    for (let k = 0; k < n; k++) { const z = k % 9 === 0 ? 2 : k % 3 === 0 ? 0 : 1, sz = [bt(.75, 1), bt(1.2, 1.8), bt(2.3, 2.9)][z], d = [bt(17, 23), bt(11, 16), bt(8, 10)][z];
      o += '<i class="z' + z + '" style="left:' + ((k * 37 + bt(0, 9)) % 104 - 4).toFixed(1) + '%;--s:' + sz.toFixed(2) + 'em;--d:' + d.toFixed(1) + 's;--w:-' + bt(0, d).toFixed(1) + 's;--x:' + bt(3, 9).toFixed(1) + 'em;--v:' + bt(2.4, 4.2).toFixed(1) + 's;--r:' + Math.round(bt(1, 3)) * (rnd() < .5 ? -360 : 360) + 'deg"><b><svg viewBox="0 0 24 24"><path fill="' + C[k % C.length] + '" d="' + P[k % 3] + '"/><path d="M3 21 15 9" stroke="#0005" stroke-width="1.200" fill="none"/></svg></b></i>'; }
    lvs.innerHTML = o; }
  const loop = now => { raf = requestAnimationFrame(loop); if (now - tl < 32 || !draw) return; tl = now; draw((now - t0) / 1000 + 20); };
  const cover = on => {
    on = on && live() && !D.hidden && !open;
    if (on) { setup(); if (!lvs.isConnected) cv.querySelector('.sh').after(lvs); if (draw && !raf) { t0 = t0 || performance.now(); raf = requestAnimationFrame(loop); gl.classList.add('on'); } }
    else { cancelAnimationFrame(raf); raf = 0; if (gl && !live()) gl.classList.remove('on'); }
    lvs.style.display = on ? '' : 'none';
  };
  const intro = () => { if (!live()) return; cv.classList.remove('intro'); void cv.offsetWidth; cv.classList.add('intro'); };

  /* ---- moving numbers ---- */
  const nums = [];
  const wrap = (el, re) => { if (!el || pdf) return; const w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t;
    while ((t = w.nextNode())) { const m = t.data.match(re); if (!m) continue; const r = t.splitText(m.index); r.splitText(m[0].length); const s = D.createElement('var'); s.className = 'cn'; r.replaceWith(s); s.append(r);
      const to = +m[0].replace(/\D/g, ''); nums.push({s, to, suf: m[0].replace(/[\d,]/g, ''), pg: pages.indexOf(el.closest('.page')), from: 0}); return; } };
  wrap($('.ms2 .big b'), /80%/); if (nums[0]) nums[0].from = 59;
  D.querySelectorAll('.facts b').forEach(b => { if (b.textContent.trim() === '700') wrap(b, /700/); });
  wrap($('.h1band b'), /8,791/); wrap($('.pg.sbo h2 em'), /117/);
  const hold = n => { n.s.style.setProperty('--cn', n.c || (n.c = getComputedStyle(n.s).color)); n.s.dataset.v = n.from.toLocaleString('en-IN') + n.suf; n.s.classList.add('go'); };
  const rest = n => { cancelAnimationFrame(n.r); n.s.classList.remove('go'); };
  const count = n => { hold(n); const a = performance.now(), d = 1700; const f = x => { const k = Math.min(1, (x - a) / d), e = 1 - Math.pow(1 - k, 3); n.s.dataset.v = Math.round(n.from + (n.to - n.from) * e).toLocaleString('en-IN') + n.suf; if (k < 1) n.r = requestAnimationFrame(f); else rest(n); }; n.r = requestAnimationFrame(f); };

  /* ---- drawings that sketch themselves ---- */
  const sks = [];
  if (window.BTW_SK && !pdf) for (const [k, src] of [['old', 'old-man'], ['tower', 'neerav-1']]) {
    const im = $('#book img[src="img/' + src + '.jpg"]'), d = window.BTW_SK[k]; if (!im || !d) continue;
    const box = im.parentElement; box.style.position = 'relative';
    const b = D.createElement('button'); b.type = 'button'; b.className = 'skb'; b.innerHTML = svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'); b.title = 'Draw it again'; b.setAttribute('aria-label', 'Draw it again: watch this drawing being sketched');
    box.append(b);
    const s = {im, d, box, c: null, r: 0, seen: false, pg: pages.indexOf(im.closest('.page'))};
    b.addEventListener('click', e => { e.stopPropagation(); if (live()) sketch(s); });
    sks.push(s);
  }
  const wipe = s => { cancelAnimationFrame(s.r); if (s.c) { s.c.remove(); s.c = null; } };
  const blank = s => { wipe(s); const c = s.c = D.createElement('canvas'); c.className = 'skc'; c.width = s.d.w * 1.5; c.height = s.d.h * 1.5;
    const P = s.box, i = s.im; c.style.cssText = 'left:' + i.offsetLeft / P.clientWidth * 100 + '%;top:' + i.offsetTop / P.clientHeight * 100 + '%;width:' + i.offsetWidth / P.clientWidth * 100 + '%;height:' + i.offsetHeight / P.clientHeight * 100 + '%;background:' + s.d.paper + ';object-fit:' + getComputedStyle(i).objectFit;
    i.after(c); return c; };
  const sketch = s => { s.seen = true; const c = blank(s), x = c.getContext('2d'), {w, h, s: S} = s.d;
    const mk = D.createElement('canvas'); mk.width = c.width; mk.height = c.height; const m = mk.getContext('2d'); m.scale(1.5, 1.5); m.lineCap = m.lineJoin = 'round'; m.lineWidth = w / 62;
    const len = S.map(p => { let l = 12; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return l; }), T = len.reduce((a, b) => a + b, 0), dur = 6500;
    let i = 0, j = 0, done = 0, a = 0;
    const f = now => { a = a || now; const k = Math.min(1, (now - a) / dur), goal = T * (k * k * (3 - 2 * k));
      m.beginPath();
      while (done < goal && i < S.length) { const p = S[i]; if (j + 3 < p.length) { m.moveTo(p[j], p[j + 1]); m.lineTo(p[j + 2], p[j + 3]); done += Math.hypot(p[j + 2] - p[j], p[j + 3] - p[j + 1]); j += 2; } else { done += 12; i++; j = 0; } }
      m.stroke();
      x.globalCompositeOperation = 'copy'; x.drawImage(mk, 0, 0); x.globalCompositeOperation = 'source-in'; x.drawImage(s.im, 0, 0, c.width, c.height);
      if (k < 1) s.r = requestAnimationFrame(f); else { c.classList.add('off'); setTimeout(() => { if (s.c === c) wipe(s); }, 800); } };
    s.r = requestAnimationFrame(f); };

  /* ---- the two logos spin while a page turns, landing on each in turn ---- */
  let spn = null, spB = false, spT = 0;
  const spin = () => { if (spT) return;
    if (!spn) { spn = D.createElement('div'); spn.setAttribute('aria-hidden', 'true'); const l = D.createElement('img'); l.alt = ''; l.src = cv.querySelector('.lg img').src;
      spn.innerHTML = '<div><div class="f">' + (window.BTW_LOGO || '') + '</div><div class="f f2"></div></div>'; spn.querySelector('.f2').append(l); $('#frame').append(spn); }
    spn.className = 'spn' + (B.pf.getOrientation() === 'landscape' ? '' : ' one'); void spn.offsetWidth; spn.classList.add('go'); if (spB) spn.classList.add('b'); spB = !spB;
    spT = setTimeout(() => { spT = 0; spn.classList.remove('go'); }, 2150); };

  /* ---- play effects as pages arrive ---- */
  let lastV = '';
  const arrive = () => { const v = vis(), key = v.join(); cover(v.includes(0)); if (key === lastV) { nums.forEach(n => { if (!v.includes(n.pg)) rest(n); }); sks.forEach(s => { if (!v.includes(s.pg)) wipe(s); }); return; }
    const first = !lastV; lastV = key;
    if (v.includes(0)) intro();
    nums.forEach(n => v.includes(n.pg) && live() ? count(n) : rest(n));
    sks.forEach(s => { if (!v.includes(s.pg)) wipe(s); else if (live() && !s.seen) s.im.complete ? sketch(s) : s.im.addEventListener('load', () => sketch(s), {once: true}); }); };
  const leave = () => { if (!live()) return; spin(); const v = vis(); nums.forEach(n => { if (!v.includes(n.pg)) hold(n); }); sks.forEach(s => { if (!v.includes(s.pg) && !s.seen && s.im.complete && s.im.offsetWidth) blank(s); }); if (!v.includes(0)) cv.classList.remove('intro'); };

  /* ---- overlays shared ---- */
  let open = null, back = null;
  const X = svg('<path d="M6 6l12 12M18 6L6 18"/>');
  const mkO = (id, title, tools, body) => { const o = D.createElement('div'); o.className = 'fxo'; o.id = id; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', id + 'T');
    o.innerHTML = '<header><h2 id="' + id + 'T">' + title + '</h2>' + tools + '<button class="ib fxx" type="button" aria-label="Close">' + X + '</button></header>' + body; D.body.append(o); o.querySelector('.fxx').addEventListener('click', shut); return o; };
  const shew = o => { back = D.activeElement; o.hidden = false; open = o; cover(false); };
  const shut = () => { if (!open) return; const o = open; open.hidden = true; open = null; if (o.id === 'tnv') o.querySelector('.new').innerHTML = ''; if (back && back.focus) back.focus(); cover(vis().includes(0)); };
  window.addEventListener('keydown', e => { if (!open) return;
    if (e.key === 'Escape') { shut(); e.preventDefault(); }
    else if (e.key === 'Tab') { const f = [...open.querySelectorAll('button:not(:disabled),input,a[href]')].filter(b => b.offsetParent !== null), i = f.indexOf(D.activeElement); if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) { f[e.shiftKey ? f.length - 1 : 0].focus(); e.preventDefault(); } }
    else if (open.id === 'rv' && (e.key === '+' || e.key === '=')) size(1); else if (open.id === 'rv' && e.key === '-') size(-1);
    else if (open.id === 'rv' && e.key === 'ArrowRight') turn(1); else if (open.id === 'rv' && e.key === 'ArrowLeft') turn(-1);
    e.stopImmediatePropagation(); }, true);

  /* ---- then and now ---- */
  const tip = $('.pg.arc .tip');
  if (tip && !pdf) {
    const b = D.createElement('button'); b.type = 'button'; b.className = 'tnb'; b.innerHTML = svg('<path d="M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4"/>') + 'Then and now'; tip.append(b);
    b.addEventListener('click', e => { e.stopPropagation(); then(); });
  }
  let tn = null;
  const then = () => {
    if (!tn) { tn = mkO('tnv', 'Then and now: 2005 and 2026', '', '<div class="tnw"><div class="tn"><div class="old"><img src="img/archive/v1-1.jpg" alt="Cover of Behind the WHEEL, Vol. I, January to March 2005"></div><div class="new"></div><div class="bar2">' + svg('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>') + '</div><span class="lb l1">2005</span><span class="lb l2">2026</span><input type="range" min="0" max="100" step="0.5" value="50" aria-label="Slide between the 2005 cover and the 2026 cover"></div></div>');
      const r = tn.querySelector('input'); r.addEventListener('input', () => { tnGo && cancelAnimationFrame(tnGo); tnSet(+r.value); }); }
    const c = pages[0].cloneNode(true); c.removeAttribute('style'); c.removeAttribute('id'); c.className = 'page'; c.querySelectorAll('.lv,.lvs').forEach(x => x.remove()); c.querySelector('.cv').classList.remove('intro'); c.inert = true;
    tn.querySelector('.new').replaceChildren(c); shew(tn); tn.querySelector('input').focus({preventScroll: true});
    if (live()) { const a = performance.now(); const f = n => { const k = Math.min(1, (n - a) / 2200); tnSet(50 + 34 * Math.sin(k * Math.PI * 2) * (1 - k * .3)); if (k < 1) tnGo = requestAnimationFrame(f); else tnSet(50); }; tnGo = requestAnimationFrame(f); } else tnSet(50);
  };
  let tnGo = 0;
  const tnSet = v => { const t = tn.querySelector('.tn'); t.style.setProperty('--x', v + '%'); t.querySelector('input').value = v; t.querySelector('.l1').style.opacity = v < 16 ? 0 : 1; t.querySelector('.l2').style.opacity = v > 84 ? 0 : 1; };

  /* ---- text view ---- */
  const arts = () => { const s = new Set([2]); D.querySelectorAll('#book .cxl [data-go]').forEach(a => s.add(+a.dataset.go)); const l = [...s].filter(n => n > 2).sort((a, b) => a - b); l.unshift(2); return l; };
  let A = null, ai = 0, rv = null, fs = st.get('fs', 19);
  const esc = s => s.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
  const BL = 'h1,h2,h3,h4,p,li,ul,ol,blockquote,figure,img,.h,section,aside,table';
  const off = e => { const d = getComputedStyle(e).display; return d === 'none' && !e.classList.contains('page'); };
  const inl = e => { let o = ''; e.childNodes.forEach(n => { if (n.nodeType === 3) o += esc(n.data); else if (n.nodeType === 1 && !n.matches('svg,script,style,button,img') && !off(n)) { const t = n.tagName, x = inl(n), blk = !/^inline$/.test(getComputedStyle(n).display); if (t === 'BR') o += ' '; else { const w = t === 'B' || t === 'STRONG' ? ['<b>', '</b>'] : t === 'I' || t === 'EM' ? ['<i>', '</i>'] : t === 'A' && /^(https?|mailto):/.test(n.href) && !n.dataset.go ? ['<a target="_blank" rel="noopener" href="' + esc(n.href).replace(/"/g, '&quot;') + '">', '</a>'] : ['', '']; o += (blk ? ' ' : '') + w[0] + x + w[1] + (blk ? ' ' : ''); } } }); return o.replace(/\s+/g, ' '); };
  const pic = (i, cap) => { const r = i.getAttribute('src') || ''; if (/\/av\/|logo/.test(r)) return ''; return '<figure><img loading="lazy" src="' + r + '" alt="' + esc(i.alt).replace(/"/g, '&quot;') + '">' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>'; };
  const walk = (e, ctx) => {
    if (e.matches('svg,script,style,button,.rh,.fo,.bmr,.skc,.clg,.qbox,.sbqr,.bioqr,.lv,.lvs') || off(e)) return '';
    if (e.tagName === 'IMG') return pic(e, '');
    if (e.tagName === 'FIGURE') { const im = [...e.querySelectorAll('img')], c = e.querySelector('figcaption'); const g = im.map((i, k) => pic(i, k === im.length - 1 && c ? inl(c) : '')).join(''); return g || (e.textContent.trim() && !im.length ? '<p>' + inl(e) + '</p>' : c ? '<p class="st">' + inl(c) + '</p>' : ''); }
    const T = e.tagName, kids = e.querySelector(BL);
    if (T === 'H2' || (e.classList.contains('h') && !kids)) { const x = inl(e).trim(); return x ? (ctx.h++ ? '<h3>' : '<h2>') + x + (ctx.h > 1 ? '</h3>' : '</h2>') : ''; }
    if (/^H[1345]$/.test(T)) return '<h3>' + inl(e) + '</h3>';
    if (!kids || T === 'P') { const x = inl(e).trim(); if (!x) return ''; const c = e.classList.contains('k') ? 'rk' : e.classList.contains('sf') ? 'st' : e.closest('.poem') ? 'ln' : ''; return '<p' + (c ? ' class="' + c + '"' : '') + '>' + x + '</p>'; }
    const direct = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
    if (direct && !e.querySelector('p,li,h3,h4,figure')) return '<p>' + inl(e) + '</p>';
    const out = [...e.children].map(k => walk(k, ctx)).join('');
    return T === 'BLOCKQUOTE' ? '<blockquote>' + out + '</blockquote>' : e.closest('.poem') ? out + '<br>' : out; };
  const nameOf = n => { const a = D.querySelector('#book .cxl [data-go="' + n + '"] .t'); if (!a) return n === 2 ? 'In this issue' : 'Page ' + n; const c = a.cloneNode(true); c.querySelectorAll('small').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const paint = () => { const a = A[ai], z = ai + 1 < A.length ? A[ai + 1] - 1 : N - 1, ctx = {h: 0}; let o = '';
    for (let n = a; n <= z; n++) { const x = walk(pages[n - 1].querySelector('.pg'), ctx); if (n > a) o += '<div class="pgn">Page ' + n + '</div>'; o += x; }
    const r = rv.querySelector('.rv0'); r.innerHTML = o; r.style.setProperty('--fs', fs + 'px'); rv.querySelector('.rvs').scrollTop = 0; rv.querySelector('h2').textContent = nameOf(a);
    const [p, q] = rv.querySelectorAll('.rvf .ib'); p.disabled = !ai; q.disabled = ai >= A.length - 1; p.querySelector('span').textContent = ai ? nameOf(A[ai - 1]) : 'Previous'; q.querySelector('span').textContent = ai < A.length - 1 ? nameOf(A[ai + 1]) : 'Next'; };
  const size = d => { fs = Math.max(16, Math.min(32, fs + d * 2)); st.set('fs', fs); rv.querySelector('.rv0').style.setProperty('--fs', fs + 'px'); };
  const turn = d => { const k = ai + d; if (k < 0 || k >= A.length) return; ai = k; paint(); };
  const text = () => { if (!A) A = arts();
    if (!rv) { rv = mkO('rv', 'Text view', '<button class="ib" type="button" aria-label="Smaller text"><span class="aa" style="font-size:14px">A−</span></button><button class="ib" type="button" aria-label="Larger text"><span class="aa" style="font-size:20px">A+</span></button>', '<div class="rvs" tabindex="-1"><article class="rv0"></article></div><div class="rvf"><button class="ib" type="button">' + svg('<path d="M15 6l-6 6 6 6"/>') + '<span></span></button><button class="ib" type="button"><span></span>' + svg('<path d="M9 6l6 6-6 6"/>') + '</button></div>');
      const b = rv.querySelectorAll('header .ib'); b[0].addEventListener('click', () => size(-1)); b[1].addEventListener('click', () => size(1));
      const f = rv.querySelectorAll('.rvf .ib'); f[0].addEventListener('click', () => turn(-1)); f[1].addEventListener('click', () => turn(1));
      rv.querySelector('.fxx').addEventListener('click', () => { if (!vis().includes(A[ai] - 1)) B.go(A[ai]); }); }
    const n = Math.max(2, (vis()[0] || 0) + 1); ai = 0; A.forEach((p, i) => { if (p <= n) ai = i; }); paint(); shew(rv); rv.querySelector('.rvs').focus({preventScroll: true}); };

  /* ---- background music: starts on every opening (the editor's choice). Browsers allow sound only after the
     reader's first tap, click or key, so where they block it the music begins with that first touch.
     The reader can stop it or set the volume at any time; the volume is remembered, the music starts each visit ---- */
  const LOOP = 64, NOTE = '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>';
  let mSt = 0, mc = null, mg = null, ms = null, mOn = false, mBusy = false, pill = null, gArm = false;
  const live2 = () => !!(mc && mc.state === 'running');
  let mv = Math.max(0, Math.min(100, +st.get('mvol', 70) || 0)), pan = null, gate = null, armed = false;
  if (mv < 20) mv = 60;  /* every opening is heard: a volume left near zero comes back at a normal level */
  const lev = () => .84 * (mv / 100) * (mv / 100);
  /* close the pop-up with a short fade; while it fades it still catches the phone's follow-up click, so the cover never turns by itself */
  const gShut = () => { if (!gate || gate.hidden || gate.classList.contains('mgo')) return; gate.classList.add('mgo'); setTimeout(() => { gate.hidden = true; gate.classList.remove('mgo'); }, 380); };
  const mUI = () => { if (gate && (live2() || !mOn)) gShut(); const b = $('#bMus'); if (b) { b.setAttribute('aria-pressed', mOn); b.title = 'Music and volume (N to play or stop)'; b.setAttribute('aria-label', 'Music and volume'); }
    if (pan) { pan.querySelector('.mpb').innerHTML = svg(mOn ? '<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>' : '<path d="M7 5l12 7-12 7z"/>') + '<span>' + (mOn ? 'Stop' : 'Play') + '</span>'; pan.querySelector('input').value = mv; pan.querySelector('input').style.setProperty('--p', mv + '%'); pan.querySelector('output').textContent = mv + '%'; } if (pill) pill.lastChild.textContent = !mOn ? 'Play music' : live2() ? 'Stop music' : 'Tap for music'; };
  const vol = (v, t) => { if (!mg) return; const n = mc.currentTime; mg.gain.cancelScheduledValues(n); mg.gain.setTargetAtTime(v, n, t); };
  /* first tap, click or key anywhere lets the waiting music start */
  /* phones accept sound only on the finger lifting (touchend, click), not on touching down: listen for those,
     keep listening until the music really plays, and never let the pop-up trap the reader */
  const unlock = () => { try { const s = mc.createBufferSource(); s.buffer = mc.createBuffer(1, 1, 22050); s.connect(mc.destination); s.start(0); } catch (e) {} };
  const arm = () => { if (armed) return; armed = true; const T = ['touchend', 'click', 'pointerup', 'keydown'];
    const stop = () => { T.forEach(t => D.removeEventListener(t, go, true)); armed = false; };
    const done = () => { stop(); tries = 0; mSt = mc.currentTime; if (mOn) vol(lev(), 1.6); mUI(); };
    const go = e => { if (e.type === 'touchend' && e.cancelable && gate && !gate.hidden && gate.contains(e.target)) e.preventDefault();  /* no page turn from this tap */
      if (!mOn || !mc) { stop(); gShut(); return; } if (live2()) { done(); return; }
      if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return;
      gArm = true; setTimeout(() => { gArm = false; }, 900); unlock();
      let r; try { r = mc.resume(); } catch (x) {}
      gShut();  /* the tap that starts the music always closes the pop-up: never a stuck screen */
      Promise.resolve(r).catch(() => {}).then(() => setTimeout(() => { if (live2()) done(); else mUI(); }, 250)); };
    T.forEach(t => D.addEventListener(t, go, true)); };
  /* the browser is holding the sound back: ask for the one tap it needs. Any tap or key starts the music and closes this */
  const gateShow = () => { if (pdf) return; if (gate) { gate.hidden = false; return; }
    gate = D.createElement('div'); gate.className = 'mgate'; gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true'); gate.setAttribute('aria-labelledby', 'mgT');
    gate.innerHTML = '<div class="mgc"><div class="mgi">' + svg(NOTE) + '</div><h2 id="mgT">Turn on the music</h2><p><i>Behind the WHEEL</i> comes with its own music. Tap anywhere to start it.</p><button type="button" class="mgb">' + svg('<path d="M7 5l12 7-12 7z"/>') + '<span>Play music</span></button><small>Change the volume any time with the \u266a\u00a0button.</small></div>';
    gate.addEventListener('click', e => { e.stopPropagation(); gShut(); if (mc && mOn && !live2()) { unlock(); try { mc.resume(); } catch (e) {} } });
    D.body.append(gate); try { gate.querySelector('.mgb').focus({preventScroll: true}); } catch (e) {} };
  const music = async auto => { if (mBusy) return;
    if (auto !== true && (gArm || (mOn && mc && !live2()))) { gArm = false; if (mc) mc.resume(); return; }  /* that touch was the one that started it */
    mOn = !mOn; mUI();
    if (!mOn) { vol(0, .35); const c = mc; setTimeout(() => { if (!mOn && c) c.suspend(); }, 1200); return; }
    try { mBusy = true; if (!mc) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} mc = new (window.AudioContext || window.webkitAudioContext)(); mg = mc.createGain(); mg.gain.value = 0; mg.connect(mc.destination); } try { Promise.resolve(mc.resume()).catch(() => {}); } catch (e) {}
      setTimeout(() => { if (mOn && mc && !live2()) { arm(); gateShow(); } }, 700);
      if (!ms) { const r = await fetch('audio/mist.mp3'); if (!r.ok) throw 0; const d = await r.arrayBuffer(), b = await new Promise((y, n) => mc.decodeAudioData(d, y, n));
        ms = mc.createBufferSource(); ms.buffer = b; ms.loop = true; ms.loopStart = .25; ms.loopEnd = .25 + LOOP; ms.connect(mg); ms.start(0, .5); }
      mBusy = false; mSt = mc.currentTime; if (mOn) vol(lev(), 1.6); mc.onstatechange = mUI; if (!live2()) { arm(); gateShow(); } mUI(); } catch (e) { mBusy = false; mOn = false; mUI(); } };
  /* softer while a page is read aloud, silent in a hidden tab */
  setInterval(() => { if (mOn && !mBusy && mg && !D.hidden && mc.currentTime > mSt + 6) vol(window.speechSynthesis && speechSynthesis.speaking ? lev() * .12 : lev(), .4); }, 700);
  D.addEventListener('visibilitychange', () => { if (mc && mOn) try { Promise.resolve(D.hidden ? mc.suspend() : mc.resume()).catch(() => {}); } catch (e) {} });

  /* volume panel */
  const place = () => { const b = $('#bMus').getBoundingClientRect(), w = pan.offsetWidth; pan.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + 'px'; pan.style.bottom = innerHeight - b.top + 10 + 'px'; };
  const panel = on => {
    if (!pan) { pan = D.createElement('div'); pan.className = 'mpn'; pan.hidden = true; pan.setAttribute('role', 'group'); pan.setAttribute('aria-label', 'Music');
      pan.innerHTML = '<button class="ib mpb" type="button"></button><label><span>Music volume</span><output></output><input id="mVol" type="range" min="0" max="100" step="5"></label>'; D.body.append(pan);
      pan.querySelector('.mpb').addEventListener('click', music);
      pan.querySelector('input').addEventListener('input', e => { mv = +e.target.value; st.set('mvol', mv); mUI(); if (mOn && !mBusy) vol(lev(), .06); }); mUI(); }
    pan.hidden = !on; $('#bMus').setAttribute('aria-expanded', on); if (on) place(); };
  D.addEventListener('pointerdown', e => { if (pan && !pan.hidden && !e.target.closest('.mpn,#bMus,.mup')) panel(false); }, true);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && pan && !pan.hidden) { panel(false); $('#bMus').focus(); } });
  window.addEventListener('resize', () => { if (pan && !pan.hidden) place(); });

  /* ---- buttons ---- */
  const bar = $('.rdr .tl');
  if (bar && B.pf) {
    bar.insertAdjacentHTML('afterbegin', '<button id="bTxt" class="ib" type="button" title="Text view, with larger text (X)" aria-label="Text view, with larger text"><span class="aa">Aa</span></button>');
    $('#fs').insertAdjacentHTML('beforebegin', '<button id="bMot" class="ib" type="button" title="Movement on or off (V)" aria-label="Movement">' + svg('<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 16v4M17 18h4"/>') + '</button>');
    /* keep the page inside the space left between the toolbars, however they wrap */
    { const sg = $('.stage'); let sz = ''; new ResizeObserver(() => { const z = sg.clientWidth + 'x' + sg.clientHeight; if (z === sz) return; sz = z; requestAnimationFrame(() => { B.fit(); window.dispatchEvent(new Event('resize')); }); }).observe(sg); }
    $('#bSnd').insertAdjacentHTML('beforebegin', '<button id="bMus" class="ib" type="button" aria-pressed="false">' + svg(NOTE) + '</button>'); $('#bMus').addEventListener('click', () => { const o = !pan || pan.hidden; if (o && !mOn) music(); panel(o); });
    pill = D.createElement('button'); pill.type = 'button'; pill.className = 'mup'; pill.innerHTML = svg(NOTE) + '<span></span>'; cv.append(pill); pill.addEventListener('click', e => { e.stopPropagation(); music(); panel(mOn); }); mUI();
    music(true);  /* every opening starts with the music */
    const ui = () => { $('#bMot').setAttribute('aria-pressed', live()); $('#bMot').disabled = mm.matches; R.classList.toggle('still', !live()); };
    const mot = () => { if (mm.matches) return; motion = !motion; st.set('motion', motion); ui(); if (!motion) { nums.forEach(rest); sks.forEach(wipe); } lastV = ''; arrive(); };
    if (!(D.fullscreenEnabled || D.webkitFullscreenEnabled)) { const f = $('#fs'); if (f) f.style.display = 'none'; }  /* iPhone: no full screen for pages */
    /* phones: the text view (Aa) is the comfortable way to read a page on a small screen; point to it once per visit */
    if (!pdf && matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) <= 600) {
      let tipDone = false; try { tipDone = !!sessionStorage.getItem('btw-aa'); } catch (e) {}
      const tip = () => { if (tipDone) return; if (D.querySelector('.mgate:not([hidden]),.ov:not([hidden]),#lb:not([hidden])')) { setTimeout(tip, 700); return; }
        const b = $('#bTxt'); if (!b || !b.offsetWidth) return; tipDone = true; try { sessionStorage.setItem('btw-aa', '1'); } catch (e) {}
        const t = D.createElement('button'); t.type = 'button'; t.className = 'aatip'; t.innerHTML = '<b>Aa</b><span>Reading on a phone? Tap Aa for this page in large, easy text.</span>';
        D.body.append(t); const r = b.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(r.left - 6, innerWidth - t.offsetWidth - 8)) + 'px'; const c = $('.ctl'); t.style.bottom = Math.round(innerHeight - (c ? c.getBoundingClientRect().top : r.top) + 8) + 'px';  /* above the controls, never over them */
        t.style.setProperty('--ax', Math.round(r.left + r.width / 2 - parseFloat(t.style.left)) + 'px');
        const bye = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }; const tm = setTimeout(bye, 8000);
        t.addEventListener('click', () => { clearTimeout(tm); t.remove(); text(); });
        setTimeout(() => D.addEventListener('pointerdown', e => { if (!t.contains(e.target)) { clearTimeout(tm); bye(); } }, {once: true, capture: true}), 400); };
      setTimeout(tip, 2200); }
    $('#bTxt').addEventListener('click', text); $('#bMot').addEventListener('click', mot); mm.addEventListener('change', () => { ui(); lastV = ''; arrive(); });
    window.addEventListener('keydown', e => { if (open || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || D.querySelector('.ov:not([hidden]),#lb:not([hidden])')) return; const k = e.key.toLowerCase(); if (k === 'x') text(); else if (k === 'v') mot(); else if (k === 'n') music(); });
    const dl = $('#hlp .keys'); if (dl) dl.insertAdjacentHTML('beforeend', '<dt><kbd>X</kbd></dt><dd>Text view: read an article in larger text</dd><dt><kbd>V</kbd></dt><dd>Movement on or off</dd><dt><kbd>N</kbd></dt><dd>Background music on or off</dd>');
    B.pf.on('flip', () => setTimeout(arrive, 30)); B.pf.on('changeState', e => { if (e.data === 'flipping' || e.data === 'user_fold') leave(); else if (e.data === 'read') setTimeout(arrive, 30); });
    B.pf.on('changeOrientation', () => setTimeout(arrive, 60)); D.addEventListener('visibilitychange', () => cover(vis().includes(0)));
    ui(); const go = () => setTimeout(arrive, 60); photo.complete ? go() : photo.addEventListener('load', go, {once: true});
  }
}
