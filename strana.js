/* === ВНЕСЕТЕ ГИ ВАШИТЕ ПОДАТОЦИ ТУКА === */
const KONTAKT = { telefon: '+389 72 313 934', ime: 'Стефан', eposta: 'spirovski.trockenbau@gmail.com' };
const $ = i => document.getElementById(i), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
const part = (name, fn) => { try { fn(); } catch (e) { console.warn(name, e); } };

/* ---------- Почетен филм: завршува во мирна слика, потоа светлото е во рацете на посетителот ---------- */
part('film', () => {
  const v = $('film'), k = $('kraj'), m = $('mrak'), b = $('svetlo'), h = document.querySelector('header');
  const end = () => { k.classList.add('on'); b.classList.add('ok'); };
  v.onended = v.onerror = end; if (calm) end(); else { const p = v.play(); p && p.catch(end); }
  b.onclick = () => { const off = m.classList.toggle('on'); b.setAttribute('aria-pressed', !off); };
  const s = () => { h.classList.toggle('on', scrollY > innerHeight * .55); h.style.setProperty('--p', clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); };
  addEventListener('scroll', s, { passive: true }); addEventListener('resize', s); s();
  new IntersectionObserver(e => { if (!e[0].isIntersecting) v.pause(); else if (!calm && !v.ended) v.play().catch(end); }).observe(v);
});

/* ---------- Видеа за монтажа ---------- */
part('montaza', () => {
  const S = [['Мерење од ѕид', 'meri', '62% 50%'], ['Нивелирање', 'nivo', '50% 50%'], ['Изолација', 'volna', '50% 50%'], ['Поставување гипс картон', 'gips', '50% 50%'], ['Глетување', 'glet', '40% 50%'], ['Бојадисување', 'boja', '78% 50%']];
  const pl = $('pl'), st = $('steps'), say = $('say');
  pl.innerHTML = S.map(([n, f, p], i) => `<video muted playsinline preload="${i ? 'none' : 'metadata'}" src="v/${f}.mp4" poster="v/${f}.webp" style="object-position:${p}" aria-label="3D видео: ${n}"></video>`).join('');
  st.innerHTML = S.map(([n], i) => `<button class="nm" type="button" aria-label="${n}"><i><b></b></i>${n}</button>`).join('') + '<button type="button" id="pauza" aria-label="Пауза"></button>';
  say.innerHTML = S.map(([n]) => `<p>${n}</p>`).join('');
  const v = [...pl.children], nm = [...st.querySelectorAll('.nm')], bar = [...st.querySelectorAll('b')], pz = $('pauza'); pl.append(pz);
  let cur = 0, want = !calm, seen = false, wait = 0;
  const icon = () => { const run = want && seen; pz.setAttribute('aria-label', run ? 'Пауза' : 'Пушти'); pz.innerHTML = run ? '<svg width="16" height="18" fill="currentColor"><path d="M1 0h5v18H1zM10 0h5v18h-5z"/></svg>' : '<svg width="16" height="18" fill="currentColor"><path d="M2 0l14 9L2 18z"/></svg>'; };
  const go = (i, play) => { clearTimeout(wait); v[cur].pause(); cur = i; v.forEach((x, k) => x.classList.toggle('on', k === i)); nm.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); [...say.children].forEach((p, k) => p.classList.toggle('on', k === i));
    const x = v[i]; if (x.readyState) x.currentTime = 0; const n = v[(i + 1) % v.length]; n.preload = 'auto'; if (play && want && seen) x.play().catch(() => {}); icon(); };
  v.forEach((x, i) => x.onended = () => { wait = setTimeout(() => go((i + 1) % v.length, true), 900); });
  nm.forEach((b, i) => b.onclick = () => { want = true; go(i, true); });
  pz.onclick = () => { const run = want && seen; want = !run; clearTimeout(wait); want ? (v[cur].ended ? go((cur + 1) % v.length, true) : v[cur].play().catch(() => {})) : v[cur].pause(); icon(); };
  const tick = () => { bar.forEach((b, k) => { const x = v[k]; b.style.transform = `scaleX(${k < cur ? 1 : k > cur ? 0 : x.duration ? x.currentTime / x.duration : 0})`; }); if (seen) requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const s = e[0].isIntersecting; if (s === seen) return; seen = s; if (s) { tick(); if (want) v[cur].play().catch(() => {}); } else { clearTimeout(wait); v[cur].pause(); } icon(); }, { threshold: .35 }).observe(pl);
  go(0, false);
});
part('videa', () => document.querySelectorAll('video[data-play]').forEach(x => {
  let s = false, w = 0; const p = () => x.play().catch(() => {}); if (calm) { x.controls = true; return; }
  x.onended = () => { w = setTimeout(() => { if (s) { x.currentTime = 0; p(); } }, 3200); };
  new IntersectionObserver(e => { s = e[0].isIntersecting; clearTimeout(w); if (s) { if (x.ended) x.currentTime = 0; p(); } else x.pause(); }, { threshold: .3 }).observe(x);
}));

/* ---------- Мал помошник за WebGL ---------- */
const gl2d = (canvas, frag) => {
  const g = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); if (!g) throw Error('нема WebGL');
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
  const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;' + frag)); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  return { g, u: n => g.getUniformLocation(p, n), draw: () => { g.viewport(0, 0, canvas.width, canvas.height); g.drawArrays(g.TRIANGLES, 0, 3); },
    tex(unit, name, src, rep, w, h) { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, !rep); w ? g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, src) : g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
      const m = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, m); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, m); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, rep ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (rep) g.generateMipmap(g.TEXTURE_2D); g.uniform1i(g.getUniformLocation(p, name), unit); } };
};

/* ---------- Тест со косо светло, Q1 до Q4 ---------- */
part('test', () => {
  const N = 512, noise = new Uint8Array(N * N * 4); { let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), ease = t => t * t * (3 - 2 * t);
    const layer = f => { const g = Float32Array.from({ length: f * f }, rnd); return (x, y) => { const u = x / N * f, w = y / N * f, i = u | 0, j = w | 0, a = ease(u - i), b = ease(w - j), i1 = (i + 1) % f, j1 = (j + 1) % f; return lerp(lerp(g[j * f + i], g[j * f + i1], a), lerp(g[j1 * f + i], g[j1 * f + i1], a), b); }; };
    const A = [4, 8, 16, 32, 64].map(layer), B = [64, 128, 256].map(layer);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let r = 0, w = .5; for (const l of A) { r += l(x, y) * w; w *= .55; } const k = (y * N + x) * 4; noise[k] = clamp(r / 1.02) * 255; noise[k + 1] = (B[0](x, y) * .35 + B[1](x, y) * .4 + B[2](x, y) * .25) * 255; noise[k + 3] = 255; } }
  const el = $('lamp'), cv = $('rake'), W = gl2d(cv, `uniform sampler2D tN;uniform vec2 L;uniform float A;uniform vec4 q;
float jx(vec2 p){return abs(fract(p.x/1.2+.5)-.5)*1.2;}
float sd(vec2 p){float y=(fract(p.y/.25)-.5)*.25;return min(length(vec2(abs(jx(p)-.03),y)),length(vec2(abs(fract(p.x/1.2)-.5)*1.2,y)));}
float H(vec2 p){float j=jx(p),n=texture2D(tN,p*.9).r,s=texture2D(tN,p*vec2(5.,.5)).r,f=texture2D(tN,p*4.).g,d=sd(p),e=j+(n-.5)*.07,paper=f*.0011;
 float q1=paper+smoothstep(.1,.085,e)*(.0035+s*.007)-smoothstep(.013,.009,d)*.004,q2=paper+smoothstep(.17,.09,e)*(.0022+s*.0026)+smoothstep(.05,.03,d+(n-.5)*.03)*.0012,q3=f*.0007+smoothstep(.32,.05,e)*.0016+s*.0011,q4=f*.0002+n*.0005;
 return dot(vec4(q1,q2,q3,q4),q);}
void main(){vec2 o=vec2(.35,.1),p=vec2(v.x*A,v.y)*1.35+o,l=vec2(L.x*A,L.y)*1.35+o;const float E=.0035;float h=H(p);
 vec3 n=normalize(vec3((h-H(p+vec2(E,0.)))/E,(h-H(p+vec2(0.,E)))/E,1.)),d=vec3(l-p,.17);float r=length(d);d/=r;float j=jx(p);
 float band=dot(q,vec4(smoothstep(.1,.08,j+(texture2D(tN,p*.9).r-.5)*.07),.75*smoothstep(.17,.1,j),1.,1.));vec3 al=mix(vec3(.47,.485,.50),vec3(.79,.79,.785),band);al*=1.-q.x*.45*smoothstep(.013,.009,sd(p));
 float k=max(dot(n,d),0.)/(.14+r*r*.85)*.9;vec3 c=al*(vec3(1.,.85,.63)*k+vec3(.055,.06,.068));c+=vec3(1.,.85,.6)*.35*exp(-dot(l-p,l-p)*300.);c=c/(1.+c*.55);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`);
  W.tex(0, 'tN', noise, true, N, N); const g = W.g, L = [.15, .56]; let w = [1, 0, 0, 0], to = w, run = 0;
  const draw = () => { g.uniform2f(W.u('L'), L[0], L[1]); g.uniform1f(W.u('A'), cv.width / cv.height); g.uniform4f(W.u('q'), ...w); W.draw(); };
  const size = () => { const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75); cv.width = r.width * d; cv.height = r.height * d; draw(); };
  const tick = () => { let m = 0; w = w.map((x, i) => { const d = to[i] - x; m = Math.max(m, Math.abs(d)); return calm || Math.abs(d) < .004 ? to[i] : x + d * .13; }); draw(); run = m > .004 ? requestAnimationFrame(tick) : 0; };
  const T = ["Q1: споевите се пополнети со прва рака. Доволно за ѕид што ќе се обложи со плочка.", "Q2: споевите и штрафовите се пополнети со два слоја материјал.", "Q3: пошироко изглетувани споеви, без видлив премин.", "Q4: цела површина изглетувана мазно."];
  $('q').innerHTML = T.map((_, i) => `<button type="button">Q${i + 1}</button>`).join(''); const set = i => { to = [0, 1, 2, 3].map(k => +(k === i)); press($('q'), i); $('qt').textContent = T[i]; if (!run) tick(); };
  [...$('q').children].forEach((b, i) => b.onclick = () => set(i));
  const mv = e => { const r = el.getBoundingClientRect(); L[0] = clamp((e.clientX - r.left) / r.width); L[1] = clamp(1 - (e.clientY - r.top) / r.height); $('ang').value = L[0] * 100; requestAnimationFrame(draw); }; el.onpointermove = el.onpointerdown = mv;
  $('ang').oninput = e => { L[0] = e.target.value / 100; draw(); }; new ResizeObserver(size).observe(el); set(0);
});

/* ---------- Студио за бои: осветлувањето е од 3D сцената, бојата се менува врз него ---------- */
let BOJA = '#3b3e43';
part('boi', () => {
  const TON = [["#e6e8ea","#c5c7cc","#9b9fa4","#686c72","#3b3e43"],["#ece7e0","#cfc6ba","#a99c8b","#766a59","#443c30"],["#f1e7d5","#d7c5a4","#b59b6b","#816736","#4c3a17"],["#f7e5cb","#e2c290","#c49549","#906200","#553600"],["#fee2cf","#eebb99","#d38b59","#9d571e","#5e2e03"],["#ffdfd3","#f7b6a1","#dd8367","#a74e32","#652814"],["#ffdddd","#f8b2b3","#de7e82","#a84950","#65242a"],["#f7e1ea","#e1bbcc","#c18da5","#8d5972","#533041"],["#ede4f4","#d0c0de","#ab93be","#78608a","#463552"],["#e1e7fe","#bcc5ee","#8f9ad4","#5d67a0","#333a60"],["#d6ebfd","#a6cced","#6da4d3","#37719f","#174060"],["#d8ecf1","#a9cfd9","#71a9b7","#3a7583","#1a444d"],["#dcede3","#b1d0be","#7dab91","#49785f","#254534"],["#e7ead7","#c6cca8","#9da471","#6a713c","#3c411c"]]; // тон карта: 14 тонови по 5 нијанси
  const LUT = {"max":2.0098,"v":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,4,5,5,5,5,5,5,6,6,6,6,6,6,6,7,7,7,8,8,9,9,10,10,11,12,12,13,14,15,15,16,17,18,19,19,20,21,22,23,24,25,26,27,28,29,30,32,33,34,35,36,38,39,40,42,43,45,46,48,49,51,53,55,56,58,60,62,64,66,68,70,72,74,77,79,81,84,86,89,91,94,96,99,102,105,107,110,113,116,119,122,125,128,130,133,136,139,141,144,147,149,152,155,157,160,162,164,167,169,171,174,176,178,180,182,184,186,188,190,192,194,195,197,199,201,202,204,206,207,209,210,212,213,215,216,217,219,220,221,222,224,225,226,227,228,229,230,231,232,233,233,234,234,235,235,236,236,237,237,238,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,253,253,254,254,254]}, st = $('stu'), hex = h => [1, 3, 5].map(i => { const c = parseInt(h.substr(i, 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  let W = null, now = hex(BOJA), to = now, run = 0;
  const draw = () => { if (!W) return; W.g.uniform3f(W.u('c'), ...now); W.draw(); }, tick = () => { let m = 0; now = now.map((x, i) => { const d = to[i] - x; m = Math.max(m, Math.abs(d)); return calm || Math.abs(d) < .001 ? to[i] : x + d * .12; }); draw(); run = m > .001 ? requestAnimationFrame(tick) : 0; };
  const img = s => new Promise((r, j) => { const i = new Image; i.onload = () => r(i); i.onerror = j; i.src = s; });
  const init = async () => { const [a, b, m] = await Promise.all(['soba.webp', 'svetlina.webp', 'maska.webp'].map(img)), c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Соба со ѕид во избраната боја');
    W = gl2d(c, `uniform sampler2D A,B,M,T;uniform vec3 c;float f(float x){return texture2D(T,vec2(clamp((log2(max(x,1e-5))+12.)/16.,.002,.998),.5)).r;}
void main(){vec3 a=texture2D(A,v).rgb,l=texture2D(B,v).rgb;l=l*l*float(${LUT.max});l*=c;float y=dot(l,vec3(.2126,.7152,.0722));l=mix(vec3(y),l,.8);vec3 o=vec3(f(l.r),f(l.g),f(l.b));gl_FragColor=vec4(mix(a,o,texture2D(M,v).r),1.);}`);
    W.tex(0, 'A', a); W.tex(1, 'B', b); W.tex(2, 'M', m); const t = new Uint8Array(1024); LUT.v.forEach((x, i) => t.set([x, x, x, 255], i * 4)); W.tex(3, 'T', t, false, 256, 1); draw(); st.replaceChildren(c); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); init().catch(e => console.warn(e)); } }, { rootMargin: '900px' }).observe(st);
  const set = h => { BOJA = h; to = hex(h); if (!run) tick(); };
  // лепеза: избраниот тон е исправен во средина, другите се отвораат лево и десно
  const deck = $('deck'), n = TON.length; let act = 0, open = false, moved = false, x0 = null;
  deck.innerHTML = TON.map((t, i) => `<div class="strip" data-i="${i}">${t.map((h, k) => `<button type="button" style="--c:${h}" data-h="${h}" aria-label="Тон ${i + 1}, нијанса ${k + 1}" aria-pressed="${h === BOJA}"></button>`).join('')}<i></i></div>`).join('');
  const strips = [...deck.children], fan = () => strips.forEach((s, i) => { let d = ((i - act) % n + n) % n; if (d > n / 2) d -= n; const a = open && d ? Math.sign(d) * (15 + (Math.abs(d) - 1) * 9.4) : open ? 0 : d * .7;
    s.style.transform = `rotate(${a}deg)${open && !d ? ' translateY(-4%) scale(1.1)' : ''}`; s.style.zIndex = 50 - Math.abs(d); s.style.transitionDelay = open && !s.done ? Math.abs(d) * 45 + 'ms' : '0ms'; s.classList.toggle('on', !d); [...s.children].forEach(b => { if (b.dataset.h) b.tabIndex = d ? -1 : 0; }); });
  const turn = k => { strips.forEach(s => s.done = true); act = ((act + k) % n + n) % n; fan(); };
  const mark = b => deck.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  deck.onclick = e => { const b = e.target.closest('button'); if (moved || !b) return; const i = +b.parentNode.dataset.i; if (i !== act) { let d = ((i - act) % n + n) % n; turn(d > n / 2 ? d - n : d); } mark(b); set(b.dataset.h); };
  deck.onpointerdown = e => { x0 = e.clientX; moved = false; }; addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 34) { moved = true; x0 = e.clientX; turn(d < 0 ? 1 : -1); } }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { x0 = null; setTimeout(() => moved = false); });
  $('levo').onclick = () => turn(-1); $('desno').onclick = () => turn(1); fan();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); open = true; fan(); } }, { threshold: .35 }).observe(deck);
  $('svoja').oninput = e => { mark(null); set(e.target.value); };
});

/* ---------- Пред и потоа ---------- */
part('pred', () => {
  const box = $('cmp'), inp = $('cmpx'), set = v => { inp.value = v; box.style.setProperty('--x', v + '%'); };
  inp.oninput = () => set(inp.value);
  box.onpointermove = box.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.buttons) return; const r = box.getBoundingClientRect(); set(clamp((e.clientX - r.left) / r.width) * 100); };
});

/* ---------- Мајсторска игра ---------- */
part('igra', () => {
  const cv = $('gc'), c = cv.getContext('2d'), Z = 900, T = ['Нивелирање', 'Пет штрафови', 'Глетување на спој', 'Бојадисување'], im = {}, load = {};
  const need = ['g_zid', 's_level', 'g_board0', 'g_board', 'g_glet', 'g_wall', 's_trowel', 's_roller'];
  let S = -1, score = [], P = { x: 450, y: 450, d: false }, last = 0, live = false, busy = false, left = 0, G = {}, seen = false;
  const all = () => Promise.all(need.map(n => load[n] ??= new Promise(r => { const i = new Image; i.onload = () => { im[n] = i; r(); }; i.onerror = r; i.src = `igra/${n}.webp`; })));
  const say = t => { $('gt').textContent = t; }, bar = x => { $('gbar').style.width = clamp(x) * 100 + '%'; }, btn = t => { $('gb').textContent = t; $('gb').hidden = !t; };
  const list = () => { $('tk').innerHTML = T.map((t, i) => `<li class="${i === S ? 'on' : score[i] != null ? 'ok' : ''}"><span>${t}</span><span>${score[i] != null ? score[i] + ' од 100' : ''}</span></li>`).join(''); };
  const layer = () => { const k = document.createElement('canvas'); k.width = k.height = Z; return k; };
  const full = n => im[n] && c.drawImage(im[n], 0, 0, Z, Z), rnd = (a, b) => a + Math.random() * (b - a);
  const masked = (n, m) => { G.t ??= layer(); const t = G.t.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, Z, Z); t.drawImage(G.src || im[n], 0, 0, Z, Z); t.globalCompositeOperation = 'destination-in'; t.drawImage(m, 0, 0); c.drawImage(G.t, 0, 0); };
  const done = v => { live = false; score[S] = Math.round(clamp(v, 0, 100)); list(); const s = score[S]; say(s >= 90 ? `${s} од 100. Мајсторски.` : s >= 65 ? `${s} од 100. Добра рака.` : `${s} од 100. Ова бара вежба.`); bar(0); btn(S < 3 ? 'Следна задача' : 'Види оценка'); };

  const start = [
    () => { G = { a: rnd(2.6, 5) * (Math.random() < .5 ? -1 : 1), v: 0 }; say('Повлечете лево или десно додека меурчето не застане меѓу двете црти. Потоа фиксирајте.'); btn('Фиксирај'); },
    () => { G = { i: 0, d: 0, s: [92, 281, 469, 656, 845].map((y, i) => ({ x: i % 2 ? 466 : 434, y, d: 0, r: 0, ok: null })) }; say('Држете притиснато за да влезе штрафот. Пуштете кога стрелката е во златното поле. Предлабоко ја кине хартијата.'); btn(''); },
    () => { G = { m: layer(), k: new Set, p: null }; left = G.T = 16; say('Влечете ја глетарката и покријте го целиот спој со штрафовите. Имате 16 секунди.'); btn(''); },
    () => { G = { m: layer(), k: new Set, p: null, load: 1 }; const s = G.src = layer(), t = s.getContext('2d'); t.drawImage(im.g_wall, 0, 0, Z, Z); t.globalCompositeOperation = 'multiply'; t.fillStyle = BOJA; t.fillRect(0, 0, Z, Z); if (im.s_roller) { const v = G.v = document.createElement('canvas'); v.width = 900; v.height = 660; const k = v.getContext('2d'); k.drawImage(im.s_roller, 0, 0); k.globalCompositeOperation = 'multiply'; k.fillStyle = BOJA; k.fillRect(94, 45, 642, 125); k.globalCompositeOperation = 'destination-in'; k.drawImage(im.s_roller, 0, 0); } left = G.T = 26; say('Обојте го целиот ѕид за 26 секунди. Кога валјакот ќе се испразни, натопете го во кадичката долу десно.'); btn(''); }];
  const stroke = (hw, hh, oy, al) => { const g = G.m.getContext('2d'), a = G.p || P, n = Math.max(1, Math.ceil(Math.hypot(P.x - a.x, P.y - a.y) / 7)); let len = 0;
    for (let i = 1; i <= n; i++) { const x = lerp(a.x, P.x, i / n), y = lerp(a.y, P.y, i / n) + oy; g.globalAlpha = al; g.fillStyle = '#000'; g.beginPath(); g.moveTo(x - hw, y - hh); for (let k = 0; k <= 8; k++) g.lineTo(x - hw + k * hw / 4, y - hh + Math.sin(x * .31 + k * 2.1) * 2); for (let k = 8; k >= 0; k--) g.lineTo(x - hw + k * hw / 4, y + hh + Math.sin(y * .23 + k * 1.7) * 2.5); g.fill();
      if (al > .4) for (let u = -hw + 6; u <= hw - 6; u += 14) G.k.add(((x + u) / 18 | 0) * 100 + (y / 18 | 0)); len += 7; } G.p = { x: P.x, y: P.y }; return len; };
  const cover = (x0, x1, y0, y1) => { let a = 0, b = 0; for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) { b++; if (G.k.has(i * 100 + j)) a++; } return a / b; };
  const step = [
    dt => { G.v *= .86; G.a += G.v * dt; full('g_zid'); c.save(); c.translate(450, 2000); c.rotate(G.a * Math.PI / 180 * .9); c.translate(0, -1550); if (im.s_level) c.drawImage(im.s_level, -225, -450, 450, 900); const x = clamp(-G.a * 9, -36, 36); c.fillStyle = 'rgba(240,255,190,.93)'; c.beginPath(); c.ellipse(x, -7, 14, 12, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x - 4, -12, 5, 3, 0, 0, 7); c.fill(); c.restore();
      c.strokeStyle = 'rgba(60,255,110,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(600, 0); c.lineTo(600, Z); c.stroke(); },
    dt => { full('g_board0'); const s = G.s[G.i]; if (s && live) { if (P.d && s.ok == null) { G.d += dt * .62; s.d = G.d; s.r += dt * 26; if (G.d > 1.25) end(); } }
      G.s.forEach((q, i) => { if (q.ok == null && i !== G.i) return; if (i === G.i && q.ok == null) { c.strokeStyle = '#d0a255'; c.lineWidth = 5; c.beginPath(); c.arc(q.x, q.y, 48 + Math.sin(performance.now() / 220) * 4, 0, 7); c.stroke(); }
        const r = lerp(21, 13, clamp(q.d)); if (q.d > 1.02) { c.fillStyle = 'rgba(70,60,48,.55)'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, z = r + 5 + (q.d - 1) * 60 * (k % 2 ? 1 : .6); c.lineTo(q.x + Math.cos(a) * z, q.y + Math.sin(a) * z); } c.fill(); }
        if (q.d < .92) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(q.x + (1 - q.d) * 26, q.y + (1 - q.d) * 12, r, r, 0, 0, 7); c.fill(); }
        const gr = c.createRadialGradient(q.x - r * .4, q.y - r * .4, 1, q.x, q.y, r); gr.addColorStop(0, '#8d9299'); gr.addColorStop(1, '#25272b'); c.fillStyle = gr; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.strokeStyle = '#0d0e10'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-r * .55, 0); c.lineTo(r * .55, 0); c.moveTo(0, -r * .55); c.lineTo(0, r * .55); c.stroke(); c.restore(); });
      c.fillStyle = 'rgba(26,28,31,.88)'; c.fillRect(780, 150, 64, 600); const y = d => 170 + d / 1.25 * 560; c.fillStyle = '#5b6067'; c.fillRect(800, 170, 24, 560); c.fillStyle = '#d0a255'; c.fillRect(800, y(.86), 24, y(1) - y(.86)); c.fillStyle = '#fff'; const yy = y(clamp(G.d, 0, 1.25)); c.beginPath(); c.moveTo(796, yy); c.lineTo(768, yy - 15); c.lineTo(768, yy + 15); c.fill(); c.fillRect(796, yy - 2, 32, 4); },
    dt => { full('g_board'); if (live && P.d) stroke(150, 5, 0, 1); else G.p = null; masked('g_glet', G.m); if (im.s_trowel) c.drawImage(im.s_trowel, P.x - 157, P.y - 98, 315, 126); const v = cover(17, 33, 1, 49); if (live) { if (P.d || left < G.T) left -= dt; bar(left / G.T); if (left <= 0 || v > .985) done(v * 100); } },
    dt => { full('g_wall'); const tray = P.x > 690 && P.y > 740; if (live && P.d && !tray) { const l = stroke(131, 20, 0, G.load > .02 ? 1 : .08); if (Math.hypot(P.x - (G.q?.x ?? P.x), P.y - (G.q?.y ?? P.y)) > 1) G.load = Math.max(0, G.load - l / 3600); } else G.p = null; G.q = { x: P.x, y: P.y }; if (tray) G.load = Math.min(1, G.load + dt * 2.2);
      masked('', G.m); c.fillStyle = '#26292d'; c.fillRect(700, 752, 184, 132); c.fillStyle = BOJA; c.fillRect(712, 764, 160, 108); c.strokeStyle = tray ? '#ecd193' : '#a4a9b0'; c.lineWidth = 4; c.strokeRect(700, 752, 184, 132); c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) c.fillRect(716, 772 + i * 17, 152, 4);
      if (G.v) c.drawImage(G.v, P.x - 197, P.y - 40, 371, 272); c.fillStyle = 'rgba(26,28,31,.85)'; c.fillRect(24, 852, 264, 24); c.fillStyle = G.load > .2 ? '#d0a255' : '#d7dade'; c.fillRect(28, 856, 256 * G.load, 16);
      let a = 0, b = 0; for (let i = 0; i < 50; i++) for (let j = 0; j < 50; j++) { if (i > 38 && j > 41) continue; b++; if (G.k.has(i * 100 + j)) a++; } if (live) { if (G.k.size || left < G.T) left -= dt; bar(left / G.T); if (left <= 0 || a / b > .985) done(a / b * 100); } }];
  function end() { const s = G.s[G.i]; if (!s || s.ok != null || s.d < .04) return; const e = s.d < .86 ? .86 - s.d : s.d > 1 ? s.d - 1 : 0; s.ok = clamp(100 - e * 330, 0, 100); if (s.d > .84 && s.d < 1.02) s.d = Math.min(s.d, 1); P.d = false; say(s.d < .86 ? 'Премалку, главата се уште штрчи.' : s.d > 1 ? 'Предлабоко, хартијата се скина.' : 'Точно, рамно со хартијата.'); G.i++; setTimeout(() => { G.d = 0; }, 160); if (G.i > 4) done(G.s.reduce((a, q) => a + q.ok, 0) / 5); }
  const loop = n => { if (!seen) { busy = false; return; } requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (S < 0 || S > 3) return; step[S](dt); };
  const wake = () => { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(loop); } };
  const intro = () => { full('g_board'); if (im.g_glet) { const m = layer(), g = m.getContext('2d'); g.fillRect(292, 330, 315, 570); masked('g_glet', m); } if (im.s_trowel) c.drawImage(im.s_trowel, 292, 232, 315, 126); G = {}; };
  const open = i => { S = i; list(); start[i](); live = true; P.d = false; P.x = 450; P.y = i === 2 ? 860 : 450; wake(); if (innerWidth <= 800) cv.scrollIntoView({ block: 'start' }); };
  $('gb').onclick = async () => { if (S === 0 && live) return done(100 - Math.max(0, Math.abs(G.a) - .05) * 45); if (S < 0 || S > 3) { score = []; $('gk').hidden = true; await all(); return open(0); } if (S < 3) return open(S + 1);
    S = 4; list(); const m = Math.round(score.reduce((a, b) => a + b, 0) / 4); say(m >= 88 ? `${m} од 100. Мајстор! Ако барате работа, јавете ни се.` : m >= 70 ? `${m} од 100. Калфа. Уште малку и сте на скеле.` : m >= 45 ? `${m} од 100. Чирак. Основата ја имате.` : `${m} од 100. За вистинскиот ѕид подобро повикајте нас.`); btn('Играј повторно'); $('gk').hidden = false; };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * Z, (e.clientY - r.top) / r.height * Z]; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); [P.x, P.y] = at(e); P.d = true; G.p = null; };
  cv.onpointermove = e => { const [x, y] = at(e); if (S === 0 && live && P.d) G.v += (x - P.x) * .28; P.x = x; P.y = y; };
  cv.onpointerup = cv.onpointercancel = () => { P.d = false; if (S === 1 && live) end(); };
  cv.onkeydown = e => { const k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (!live || !(d || k === ' ')) return; e.preventDefault(); if (S === 0 && d) G.v += d[0] * 2.2; else if (k === ' ') { if (S === 1 && !e.repeat) P.d = true; } else if (S > 1) { P.d = true; P.x = clamp(P.x + d[0] * 26, 0, Z); P.y = clamp(P.y + d[1] * 26, 0, Z); } };
  cv.onkeyup = e => { if (S === 1 && e.key === ' ') { P.d = false; end(); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) { all().then(() => { if (S < 0) intro(); }); if (S >= 0) wake(); } }, { rootMargin: '300px' }).observe(cv);
  const dlg = $('igra'), shut = () => dlg.close(); $('igraj').onclick = () => { dlg.showModal(); wake(); }; $('zatvori').onclick = shut; $('gk').onclick = shut; dlg.onclick = e => { if (e.target === dlg) shut(); };
  list(); say('Нивелирајте, штрафете, глетувајте и бојадисувајте. Трае околу една минута.'); window.__igra = { P, get G() { return G; }, get S() { return S; } };
});

/* ---------- Контакт ---------- */
part('godina', () => { $('god').textContent = Math.max(2026, new Date().getFullYear()); });
part('kontakt', () => {
  const K = KONTAKT, link = (el, href, t) => { const a = document.createElement('a'); a.href = href; a.textContent = t; el.append(a); return a; };
  K.telefon ? link($('tel'), 'tel:' + K.telefon.replace(/[^+\d]/g, ''), K.telefon) : $('tel').textContent = '+389 7X XXX XXX'; K.eposta ? link($('mail'), 'mailto:' + K.eposta, K.eposta) : $('mail').textContent = 'вашата е-пошта';
  $('f').onsubmit = e => { e.preventDefault(); const v = i => $(i).value.trim();
    const m = [`Здраво, јас сум ${v('ime')}.`, `Ми треба: ${v('usluga')}.`, v('mesto') && `Место: ${v('mesto')}`, v('opis'), `Телефон: ${v('broj')}`, v('email') && `Е-пошта: ${v('email')}`].filter(Boolean).join('\n');
    $('msg').textContent = m; const w = $('via'); w.textContent = ''; const q = encodeURIComponent(m), n = K.telefon.replace(/\D/g, '');
    if (n) { link(w, `https://wa.me/${n}?text=${q}`, 'WhatsApp').className = 'btn'; link(w, `viber://chat?number=%2B${n}&draft=${q}`, 'Viber').className = 'btn'; }
    if (K.eposta) link(w, `mailto:${K.eposta}?subject=${encodeURIComponent('Барање понуда')}&body=${q}`, 'Е-пошта').className = 'btn';
    const c = document.createElement('button'); c.type = 'button'; c.className = 'btn'; c.textContent = 'Копирај порака'; w.append(c);
    c.onclick = () => navigator.clipboard.writeText(m).then(() => c.textContent = 'Копирано', () => { getSelection().selectAllChildren($('msg')); c.textContent = 'Означено, копирајте рачно'; }); $('out').hidden = false; $('out').focus(); };
});
