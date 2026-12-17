(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var VER = (function () { var m = /[?&]v=([\w-]+)/.exec((doc.currentScript || {}).src || ''); return m ? m[1] : '1'; })();
  var WA = 'https://wa.me/77777118080';
  var NB = ' ';

  /* ---------- язык ---------- */
  var RU = {
    'apt.n82': '2-комнатная квартира, 82' + NB + 'м²',
    'apt.n101': '2-комнатная квартира, 101' + NB + 'м²',
    'apt.n125': '3-комнатная квартира, 125' + NB + 'м²',
    'apt.n3': '3-комнатная квартира, 145-149' + NB + 'м²',
    'apt.n4': '4-комнатная квартира, 175-179' + NB + 'м²',
    'apt.m2': 'м²', 'apt.cur': 'тг', 'apt.range': 'от {a} до {b}' + NB + '{cur}',
    'apt.pay1': 'Полная оплата или стандартная ипотека', 'apt.pay2': 'Рассрочка от застройщика',
    'wa.general': 'Здравствуйте! Подскажите, пожалуйста, какие квартиры сейчас доступны в Bereke Park.',
    'wa.card': 'Здравствуйте! Меня интересует {name} в Bereke Park. Способ оплаты - {pay}. Подскажите, пожалуйста, на каких этажах есть такая планировка.',
    'wa.incl': 'Здравствуйте! Подскажите, пожалуйста, на каких условиях предоставляются кладовая и парковочное место при покупке квартиры в Bereke Park.',
    'wa.visit': 'Здравствуйте! Хочу записаться на просмотр квартир в Bereke Park. Какое время можно выбрать?',
    'wa.form': 'Здравствуйте! Хочу подобрать квартиру в Bereke Park. Меня зовут {name}, мой телефон - {phone}. Количество комнат - {rooms}. Способ оплаты - {pay}.'
  };
  var lang = 'ru', dict = null, orig = new Map();
  var nodes = $$('[data-i18n]');
  nodes.forEach(function (n) { orig.set(n, n.innerHTML); RU[n.getAttribute('data-i18n')] = n.innerHTML; });
  function t(k) { return (lang !== 'ru' && dict && dict[k] != null) ? dict[k] : (RU[k] != null ? RU[k] : k); }
  function plain(s) { var d = doc.createElement('div'); d.innerHTML = s; return d.textContent; }
  function applyLang() {
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      var v = (lang !== 'ru' && dict && dict[k] != null) ? dict[k] : orig.get(n);
      if (n.tagName === 'TITLE') doc.title = plain(v); else n.innerHTML = v;
    });
    root.lang = lang;
    heroBanner();
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    renderPicker(false);
    requestAnimationFrame(function () { movePills(); fitScene(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  }
  // подпись на баннере героя нарисована в картинке - свой файл на каждый язык
  function heroBanner() {
    var im = $('.hb-img'); if (!im) return;
    var p = 'assets/photos/hero-' + lang, v = '.webp?v=20261217';
    if (im.getAttribute('src') === p + v) return;
    im.srcset = p + '-s' + v + ' 760w, ' + p + '-m' + v + ' 1100w, ' + p + v + ' 1920w, ' + p + '-2560' + v + ' 2560w';
    im.src = p + v;
  }
  function setLang(l, save) {
    if (save) { try { localStorage.setItem('bp-lang', l); } catch (e) {} }
    if (l === 'ru') { lang = 'ru'; dict = null; applyLang(); return; }
    var name = l === 'kk' ? 'SITE_KK' : 'SITE_EN';
    if (window[name]) { lang = l; dict = window[name]; applyLang(); return; }
    var s = doc.createElement('script');
    s.src = 'assets/lang/' + l + '.js?v=' + VER;
    s.onload = function () { lang = l; dict = window[name] || {}; applyLang(); };
    s.onerror = function () { lang = 'ru'; dict = null; applyLang(); };
    doc.head.appendChild(s);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });

  /* ---------- конверсии Google Ads ---------- */
  var AW = 'AW-18636467353/', CONV = { tel: AW + 'quTVCIm6680dEJnZx7ZF', contact: AW + 'cE_5CIG45M0dEJnZx7ZF', form: AW + 'nE8mCPj35M0dEJnZx7ZF' };
  function conv(k) { if (typeof window.gtag === 'function') window.gtag('event', 'conversion', { 'send_to': CONV[k], 'value': 1.0, 'currency': 'USD' }); }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href*="wa.me/"],a[href*="instagram.com"],a[href*="t.me/"],a[href^="mailto:"]');
    if (!a) return;
    conv(a.getAttribute('href').indexOf('tel:') === 0 ? 'tel' : 'contact');
  });

  /* ---------- WhatsApp: текст собирается в момент клика ---------- */
  function waUrl(text) { return WA + '?text=' + encodeURIComponent(text); }
  function payName() { return plain(t(state.pay === 1 ? 'apt.pay1' : 'apt.pay2')); }
  function waText(kind) {
    if (kind === 'card') return plain(t('wa.card')).replace('{name}', plain(t(cur().name))).replace('{pay}', payName());
    return plain(t('wa.' + kind));
  }
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa]');
    if (a) a.href = waUrl(waText(a.dataset.wa));
  }, true);

  /* ---------- подбор квартиры ---------- */
  var APTS = [
    { id: '82', rooms: 2, name: 'apt.n82', area: '81,27', a: [81.27], plans: ['plan-2k-81'] },
    { id: '101', rooms: 2, name: 'apt.n101', area: '100,52', a: [100.52], plans: ['plan-2k-100'] },
    { id: '125', rooms: 3, name: 'apt.n125', area: '124,97', a: [124.97], plans: ['plan-3k-125'] },
    { id: '3', rooms: 3, name: 'apt.n3', area: '145-149', a: [145, 149], plans: ['plan-3k-149-v4'] },
    { id: '4', rooms: 4, name: 'apt.n4', area: '175-179', a: [175, 179], plans: ['plan-4k-175-v4'] }
  ];
  var RATE = { 1: 405000, 2: 415000 };
  var state = { rooms: 3, id: '3', pay: 1, plan: 0 };
  var shown = [58725000, 60345000];
  function cur() { return APTS.filter(function (x) { return x.id === state.id; })[0]; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); }
  function sumText(v) {
    var c = plain(t('apt.cur'));
    if (v.length === 1 || v[0] === v[1]) return fmt(v[0]) + NB + c;
    return plain(t('apt.range')).replace('{a}', fmt(v[0])).replace('{b}', fmt(v[1])).replace('{cur}', c);
  }
  var elName = $('#pk-name'), elArea = $('#pk-area'), elRate = $('#pk-rate'), elSum = $('#pk-sum'),
      elPlan = $('#pk-plan'), elView = $('.sheet-view'), elStub = $('.sheet-stub'), elVars = $('.sheet-vars'), elAreas = $('.pk-areas');
  function renderPicker(anim) {
    var a = cur(), rate = RATE[state.pay];
    var target = a.a.map(function (x) { return x * rate; });
    if (target.length === 1) target = [target[0], target[0]];
    elName.textContent = plain(t(a.name)).replace(/(\d)-(\d)/, '$1\u2011$2');
    elArea.textContent = a.area + NB + plain(t('apt.m2'));
    elRate.textContent = fmt(rate) + NB + plain(t('apt.cur'));
    var single = a.a.length === 1;
    if (anim && window.gsap && !reduce) {
      var o = { x: shown[0], y: shown[1] };
      gsap.to(o, { x: target[0], y: target[1], duration: .8, ease: 'power3.out', overwrite: true, onUpdate: function () {
        elSum.textContent = sumText(single ? [o.x] : [o.x, o.y]);
      }, onComplete: function () { elSum.textContent = sumText(single ? [target[0]] : target); } });
      gsap.fromTo([elName, '.pk-rows'], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .06, ease: 'power3.out', overwrite: true });
    } else elSum.textContent = sumText(single ? [target[0]] : target);
    shown = target;
    // площади
    var same = APTS.filter(function (x) { return x.rooms === state.rooms; });
    elAreas.innerHTML = '';
    same.forEach(function (x) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = x.area + NB + plain(t('apt.m2'));
      b.setAttribute('aria-pressed', String(x.id === state.id));
      b.addEventListener('click', function () { state.id = x.id; state.plan = 0; renderPicker(true); });
      elAreas.appendChild(b);
    });
    // планировка
    var has = a.plans.length > 0;
    elView.hidden = !has; if (elStub) elStub.hidden = has; $('.pk-open').hidden = !has;
    elVars.innerHTML = '';
    if (has) {
      var src = 'assets/plans/' + a.plans[state.plan] + '.webp';
      if (elPlan.getAttribute('src') !== src) {
        elPlan.setAttribute('src', src);
        if (anim && window.gsap && !reduce) gsap.fromTo(elPlan, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .6, ease: 'power3.out' });
      }
      elPlan.alt = plain(t(a.name));
      if (a.plans.length > 1) a.plans.forEach(function (p, i) {
        var b = doc.createElement('button'); b.type = 'button'; b.textContent = String(i + 1);
        b.setAttribute('aria-pressed', String(i === state.plan));
        b.addEventListener('click', function () { state.plan = i; renderPicker(true); });
        elVars.appendChild(b);
      });
    } else if (elStub && anim && window.gsap && !reduce) gsap.fromTo(elStub, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5 });
  }
  function movePills() {
    $$('.seg').forEach(function (seg) {
      var on = $('button[aria-pressed="true"]', seg), pill = $('.seg-pill', seg);
      if (!on || !pill) return;
      pill.style.width = on.offsetWidth + 'px'; pill.style.height = on.offsetHeight + 'px';
      pill.style.top = on.offsetTop + 'px'; pill.style.bottom = 'auto';
      pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    });
  }
  function press(group, btn) { $$('button', group).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); }); movePills(); }
  $$('.seg-rooms button').forEach(function (b) { b.addEventListener('click', function () {
    state.rooms = +b.dataset.rooms; state.id = APTS.filter(function (x) { return x.rooms === state.rooms; })[0].id; state.plan = 0;
    press(b.parentNode, b); renderPicker(true);
    var r = $('#lead-form input[name="rooms"][value="' + state.rooms + '"]'); if (r) r.checked = true;
  }); });
  $$('.seg-pay button').forEach(function (b) { b.addEventListener('click', function () { state.pay = +b.dataset.pay; press(b.parentNode, b); renderPicker(true); }); });
  window.addEventListener('resize', movePills);

  var lbx = $('#lbx');
  function openPlan() { if (!lbx.showModal) return; $('img', lbx).src = elPlan.getAttribute('src'); $('img', lbx).alt = elPlan.alt; lbx.showModal(); }
  elView.addEventListener('click', openPlan); $('.pk-open').addEventListener('click', openPlan);
  lbx.addEventListener('click', function (e) { if (e.target === lbx || e.target.closest('.lbx-x')) lbx.close(); });

  /* ---------- форма ---------- */
  var form = $('#lead-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, name = f.name.value.trim(), phone = f.phone.value.trim();
    var okP = phone.replace(/\D/g, '').length >= 10;
    f.phone.closest('.fld').classList.toggle('err', !okP);
    f.name.closest('.fld').classList.toggle('err', !name);
    f.phone.setAttribute('aria-invalid', String(!okP)); f.name.setAttribute('aria-invalid', String(!name));
    if (!okP) { f.phone.focus(); return; }
    if (!name) { f.name.focus(); return; }
    var txt = plain(t('wa.form')).replace('{name}', name).replace('{phone}', phone).replace('{rooms}', f.rooms.value).replace('{pay}', plain(t(form.querySelector('input[name=pay]:checked').dataset.k)));
    $('.form-ok', form).hidden = false;
    conv('form');
    window.open(waUrl(txt), '_blank', 'noopener');
  });

  /* ---------- меню ---------- */
  var mnav = $('#mnav'), burger = $('.burger');
  function menu(open) { mnav.hidden = !open; doc.body.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', String(open)); if (lenis) { open ? lenis.stop() : lenis.start(); } }
  burger.addEventListener('click', function () { menu(mnav.hidden); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) { menu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1400px)').addEventListener('change', function (m) { if (m.matches && !mnav.hidden) menu(false); });
  mnav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  var hdr = $('#hdr');
  function onScrollHdr() { var st = $('.stage'); hdr.classList.toggle('solid', window.scrollY > st.offsetTop + st.offsetHeight - 80 || window.innerWidth <= 820); }

  /* ---------- мобильная сцена: высота по низу текста ---------- */
  var mqMob = window.matchMedia('(max-width: 820px)'), sceneEl = $('.scene');
  function fitScene() {
    var st = $('.hero-stage'), sp = $('.place-stage');
    if (!sceneEl || !st || !sp) return;
    if (!mqMob.matches) { st.style.removeProperty('--sch-h'); sp.style.removeProperty('--sch-p'); return; }
    var H = window.innerHeight, mb = $('.mbar') ? $('.mbar').offsetHeight : 0, hc = $('.hero-copy'), pc = $('.place-copy');
    var extra = 0;
    $$('.state-body p', pc).forEach(function (p) { extra = Math.max(extra, p.scrollHeight + 8); });
    var fit = function (top) { return Math.max(110, Math.min(H - mb - top, Math.round(H * .5))) + 'px'; };
    st.style.setProperty('--sch-h', fit(hc.offsetTop + hc.offsetHeight + 14));
    sp.style.setProperty('--sch-p', fit(pc.offsetTop + pc.offsetHeight + extra + 52));
  }
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth === lastW) return; lastW = window.innerWidth; fitScene(); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitScene);
  fitScene();


  /* ---------- лента ---------- */
  $$('.reel-wrap').forEach(function (w) {
    var reel = $('.reel', w), prev = $('.prev', w), next = $('.next', w);
    function step(d) { var it = $('.reel-i', reel); reel.scrollBy({ left: d * (it.offsetWidth + 20), behavior: 'smooth' }); }
    function upd() { prev.disabled = reel.scrollLeft < 4; next.disabled = reel.scrollLeft + reel.clientWidth > reel.scrollWidth - 4; }
    prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
    reel.addEventListener('scroll', upd, { passive: true }); window.addEventListener('load', upd); upd();
  });

  /* ---------- «в стоимость»: подсветка чертежа ---------- */
  var draw = $('.incl-draw'), items = $$('.incl-list li');
  function part(p) { draw.dataset.part = p; items.forEach(function (li) { li.classList.toggle('on', li.dataset.part === p); }); }
  items.forEach(function (li) { li.addEventListener('mouseenter', function () { part(li.dataset.part); stopCycle(); }); li.addEventListener('click', function () { part(li.dataset.part); stopCycle(); }); });
  var cyc = null, ci = 0;
  function startCycle() { if (cyc || reduce) return; cyc = setInterval(function () { ci = (ci + 1) % items.length; part(items[ci].dataset.part); }, 2600); }
  function stopCycle() { clearInterval(cyc); cyc = null; }

  /* ---------- плавность и сцены ---------- */
  var lenis = null;
  function boot() {
    var hasG = !!window.gsap;
    if (hasG) gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis && !reduce && hasG) {
      lenis = new Lenis({ duration: 1.1, anchors: false });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (tm) { lenis.raf(tm * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    // якоря
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var el = doc.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
      e.preventDefault();
      var y = el.getBoundingClientRect().top + window.scrollY - (el.classList.contains('anchor') || el.id === 'top' ? 0 : 70);
      if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
    window.addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
    movePills();
    if (!hasG) { root.classList.remove('js'); return; }
    stage(); reveals();
  }

  // герой: живая вода на WebGL - рябь только по маске озера (hero-bp-water.png), каждый кадр на видеокарте
  function heroWater() {
    var cv = $('.hb-gl'), img = $('.hb-img');
    if (!cv || !img || reduce) return;
    var gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return;
    var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var FS = 'precision mediump float;varying vec2 v;uniform sampler2D im,mk;uniform vec4 cr;uniform float t;' +
      'void main(){vec2 u=cr.xy+vec2(v.x,.69+v.y*.31)*cr.zw;float m=texture2D(mk,u).r;if(m<.01){gl_FragColor=vec4(0.);return;}' +
      'float d=(.55+.45*smoothstep(.72,1.,u.y))*smoothstep(.15,.85,m);' +
      'float w1=sin(u.y*240.-t*2.4+sin(u.x*8.+t*.9)*2.6);float w2=sin(u.y*150.+u.x*26.-t*1.7);float w3=sin(u.y*90.-u.x*14.+t*1.2);' +
      'vec2 o=vec2(w1*.0055+w2*.003+w3*.002,w2*.0024)*d;vec3 c=texture2D(im,u+o).rgb;' +
      'c*=1.-.06*w2*d;c+=vec3(.18,.2,.22)*pow(max(0.,w1*w2),3.)*d;gl_FragColor=vec4(c*m,m);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var uT = gl.getUniformLocation(pr, 't'), uC = gl.getUniformLocation(pr, 'cr');
    gl.uniform1i(gl.getUniformLocation(pr, 'im'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'mk'), 1);
    function tex(unit, el) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el);
    }
    var IA = 1920 / 1009, ready = 0, on = true, raf = 0, t0 = performance.now();
    function size() {
      var r = cv.parentNode.getBoundingClientRect(), c = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cv.width = Math.max(1, Math.round(c.width * dpr)); cv.height = Math.max(1, Math.round(c.height * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
      // та же кадровка, что object-fit:cover + object-position у картинки
      var pos = getComputedStyle(img).objectPosition.split(' '), px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1]) / 100;
      var BA = r.width / Math.max(r.height, 1), fx = 1, fy = 1;
      if (BA > IA) fy = IA / BA; else fx = BA / IA;
      gl.uniform4f(uC, (1 - fx) * px, (1 - fy) * py, fx, fy);
    }
    function draw(now) { gl.uniform1f(uT, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    function frame(now) { raf = 0; if (!on || ready < 2) return; draw(now); raf = requestAnimationFrame(frame); }
    function go() { if (!raf && on && ready === 2) raf = requestAnimationFrame(frame); }
    function load(src, unit) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { tex(unit, im); ready++; if (ready === 2) { size(); go(); } };
      im.src = src;
    }
    function start() { load(img.currentSrc || img.src, 0); load('assets/photos/hero-bp-water.png', 1); }
    if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
    window.addEventListener('resize', function () { if (ready === 2) { size(); draw(performance.now()); } });
    new IntersectionObserver(function (es) { on = es[0].isIntersecting && !document.hidden; go(); }).observe(cv);
    document.addEventListener('visibilitychange', function () { on = !document.hidden; go(); });
  }

  function stage() {
    var hs = $('.hero-stage'), st = $('.place-stage');
    heroWater();
    // «Место»: озеро -> ветер -> вода
    var disp = $('#rip2-d'), refl = $('.sc-reflect', st);
    var ctl = $$('.scene-ctl button', st), bar = $('.ctl-line b', st);
    var rip = { s: 0 }, lastS = -1;
    function setRip() { var v = Math.round(rip.s); if (v === lastS) return; lastS = v; disp.setAttribute('scale', v); refl.style.filter = v < 1 ? 'none' : 'url(#rip2)'; }
    var line = $('.rl-line', st);
    gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set($('.rl-flood', st), { scaleY: 0 });
    gsap.set($$('.rl-houses, .rl-dim, .rl-t', st), { opacity: 0 });
    gsap.set($$('.sc-glint', st), { opacity: 0 });
    var E = 'power2.inOut', q = function (sel) { return $$(sel, st); };
    var tl = gsap.timeline({ paused: true, defaults: { ease: E } });
    var order = ['lake', 'wind', 'flood'], pos = { lake: .1, wind: .52, flood: 1 };
    function mark(s) {
      st.dataset.state = s;
      ctl.forEach(function (b) { b.classList.toggle('on', b.dataset.go === s); b.setAttribute('aria-pressed', String(b.dataset.go === s)); });
    }
    // озеро: зеркальная гладь, круги на воде
    tl.to(q('.sc-rings'), { opacity: .8, duration: .1 }, .04)
      // ветер
      .to(q('.sc-rings'), { opacity: 0, duration: .06 }, .33)
      .to(rip, { s: 54, duration: .14, onUpdate: setRip }, .35)
      .to(q('.sc-glint.g1'), { opacity: .7, duration: .1 }, .35)
      .to(q('.sc-glint.g2'), { opacity: .45, duration: .1 }, .35)
      .to(q('.sc-wind'), { opacity: .9, duration: .1 }, .35)
      .fromTo(q('.sc-rose'), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .1 }, .37)
      // вода: разрез рельефа
      .to(q('.sc-wind'), { opacity: 0, duration: .07 }, .66)
      .to(q('.sc-rose'), { opacity: 0, duration: .06 }, .66)
      .to(rip, { s: 0, duration: .09, onUpdate: setRip }, .66)
      .to(q('.sc-glint'), { opacity: 0, duration: .07 }, .66)
      .to(q('.sc-relief'), { opacity: 1, duration: .07 }, .7)
      .to(line, { strokeDashoffset: 0, duration: .08, ease: 'none' }, .72)
      .to(q('.rl-houses'), { opacity: 1, duration: .05 }, .75)
      .to(q('.rl-flood'), { scaleY: 1, duration: .08, ease: 'power1.out' }, .77)
      .to(q('.rl-dim, .rl-t'), { opacity: 1, duration: .04, stagger: .01 }, .82)
      .to({}, { duration: .1 }, .9);
    setRip();
    // смена состояний: кнопки, заголовки, автосмена, пока блок на экране
    var water = $('.sc-water', st), cur = 'lake', auto = !reduce, inView = false, timer = null;
    function go(s, instant) {
      if (s === cur && !instant) return;
      var from = order.indexOf(cur), to = order.indexOf(s);
      cur = s; mark(s);
      if (instant || reduce) { tl.progress(pos[s]); return; }
      if (Math.abs(to - from) > 1) {
        // через шаг (вода -> озеро) не прогоняем ветер: короткая смена кадра
        gsap.timeline().to(water, { opacity: 0, duration: .2, ease: 'power1.in' })
          .add(function () { tl.pause(); tl.progress(pos[s]); })
          .to(water, { opacity: 1, duration: .35, ease: 'power1.out' });
      } else tl.tweenTo(pos[s], { duration: .7, ease: 'power2.out' });
    }
    var DWELL = 4;
    function tick() {
      if (timer) timer.kill();
      if (!auto || !inView) return;
      var i = order.indexOf(cur);
      timer = gsap.fromTo(bar, { '--p': i / 3 }, { '--p': (i + 1) / 3, duration: DWELL, ease: 'none', onComplete: function () { go(order[(i + 1) % 3]); tick(); } });
    }
    function pick(s) { auto = false; if (timer) timer.kill(); bar.style.setProperty('--p', (order.indexOf(s) + 1) / 3); go(s); }
    ctl.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.go); }); });
    $$('.state', st).forEach(function (a) { $('h3', a).addEventListener('click', function () { pick(a.dataset.s); }); });
    ScrollTrigger.create({ trigger: st, start: 'top 60%', end: 'bottom 40%', onToggle: function (s) { inView = s.isActive; if (inView) tick(); else if (timer) timer.pause(); } });
    // якоря #veter / #voda открывают своё состояние
    function fromHash() { var h = location.hash; if (h === '#veter') pick('wind'); else if (h === '#voda') pick('flood'); }
    doc.addEventListener('click', function (e) { var a = e.target.closest('a[href="#veter"],a[href="#voda"]'); if (a) setTimeout(function () { pick(a.getAttribute('href') === '#veter' ? 'wind' : 'flood'); }, 400); });
    mark('lake'); go('lake', true); fromHash();
    // вход героя
    if (!reduce) {
      var hero = $('.hero-copy'), h1 = $('.h1', hero);
      var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro.from('.hero-copy .kicker', { opacity: 0, y: 16, duration: .8 }, .3);
      if (window.SplitText && doc.fonts) {
        gsap.set(h1, { opacity: 0 });
        doc.fonts.ready.then(function () {
          gsap.set(h1, { opacity: 1 });
          var sp = new SplitText(h1, { type: 'lines', mask: 'lines' });
          gsap.from(sp.lines, { yPercent: 105, duration: 1.1, stagger: .09, ease: 'power4.out', delay: .15, onComplete: function () { sp.revert(); if (lang !== 'ru') applyLang(); } });
        });
      } else intro.from(h1, { opacity: 0, y: 24, duration: 1 }, .4);
      intro.from(['.hero-copy .lead', '.hero-btns', '.hero-ig'], { opacity: 0, y: 18, duration: .9, stagger: .09 }, .75);
    }
  }

  function reveals() {
    if (reduce) { $('.incl-draw').classList.add('drawn'); $$('.scheme').forEach(function (f) { f.classList.add('drawn'); }); return; }
    var ease = 'power3.out';
    $$('.sec-head').forEach(function (h) {
      gsap.to(h.children, { opacity: 1, y: 0, duration: 1, stagger: .09, ease: ease, scrollTrigger: { trigger: h, start: 'top 84%' } });
    });
    $$('.incl-text .kicker,.incl-text .h2,.incl-text .lead,.office-text .kicker,.office-text .h2,.office-text .lead,.lead-text>*').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 22, duration: 1, ease: ease, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    ScrollTrigger.batch('.rv', { start: 'top 88%', onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: .09, ease: ease }); } });
    ScrollTrigger.batch('.pt:not(.rv), .acc details, .cont-c, .pk-left, .pk-right', { start: 'top 90%', onEnter: function (els) { gsap.from(els, { opacity: 0, y: 24, duration: .9, stagger: .09, ease: ease }); } });
    // кадр открывается шторкой снизу вверх, без размытия
    $$('.mirror-in').forEach(function (f) {
      var img = $('img', f);
      gsap.set(img, { clipPath: 'inset(100% 0 0 0)' });
      ScrollTrigger.create({ trigger: f, start: 'top 82%', once: true, onEnter: function () {
        gsap.timeline({ onComplete: function () { gsap.set(img, { clearProps: 'clipPath' }); } })
          .to(img, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0)
          .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
      } });
    });
    $$('.scheme').forEach(function (f) {
      ScrollTrigger.create({ trigger: f, start: 'top 78%', once: true, onEnter: function () { f.classList.add('drawn'); } });
    });
    // чертёж
    ScrollTrigger.create({ trigger: '.incl-draw', start: 'top 75%', onEnter: function () { $('.incl-draw').classList.add('drawn'); startCycle(); }, onLeave: stopCycle, onEnterBack: startCycle, onLeaveBack: stopCycle });
    // счётчики
    $$('[data-count]').forEach(function (b) {
      var to = +b.dataset.count, pre = b.dataset.prefix || '', o = { v: to * .86 };
      ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: function () {
        gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: function () { b.textContent = pre + (b.hasAttribute('data-plain') ? Math.round(o.v) : fmt(o.v)); } });
      } });
    });
    gsap.from('.pay-bar i', { scaleX: 0, duration: 1.2, ease: 'power3.inOut', stagger: .15, scrollTrigger: { trigger: '.pay-cols', start: 'top 75%' } });
    // потолок: размерная линия и цифра
    gsap.from('.ceil-dim', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: '.ceil', start: 'top 80%' } });
    gsap.from('.ceil-num', { opacity: 0, x: 40, duration: 1.1, ease: ease, scrollTrigger: { trigger: '.ceil', start: 'top 78%' } });
    // параллакс ленты и фонов
    $$('.reel-i img').forEach(function (im, i) {
      gsap.fromTo(im, { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.faq-bg', { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.faq', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.lead-bg img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.lead-sec', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.form', { y: 40, opacity: 0, duration: 1.1, ease: ease, scrollTrigger: { trigger: '.form', start: 'top 85%' } });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  renderPicker(false);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();

  // язык: ?lang= главнее сохранённого выбора; по языку браузера не угадываем
  (function () {
    var q = /[?&]lang=(ru|kk|en)\b/.exec(location.search), saved = null;
    try { saved = localStorage.getItem('bp-lang'); } catch (e) {}
    var l = q ? q[1] : saved;
    if (l && l !== 'ru' && /^(kk|en)$/.test(l)) setLang(l, false);
  })();
})();

/* Ссылка «Ход строительства»: клиент меняет её в Google-таблице, без перезаливки сайта */
(function(){
  var SHEET='https://docs.google.com/spreadsheets/d/1pVR2-Uz014StwPArpfRMux6HaTNk64UAj72JoXnVGgM/export?format=csv';
  var links=document.querySelectorAll('a[data-ig-progress]');
  if(!links.length||!window.fetch)return;
  function apply(u){
    if(!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.\/?=&%-]+$/.test(u))return;
    for(var i=0;i<links.length;i++)links[i].href=u;
  }
  function parse(csv){
    var row=(csv.split(/\r?\n/)[1]||'');
    var m=row.match(/(https:\/\/[^\s",]+)/);
    return m?m[1]:'';
  }
  try{var c=JSON.parse(sessionStorage.getItem('bpIg')||'null');if(c&&Date.now()-c.t<300000){apply(c.u);return;}}catch(e){}
  fetch(SHEET).then(function(r){return r.ok?r.text():'';}).then(function(t){
    var u=parse(t);if(!u)return;apply(u);
    try{sessionStorage.setItem('bpIg',JSON.stringify({u:u,t:Date.now()}));}catch(e){}
  }).catch(function(){});
})();
