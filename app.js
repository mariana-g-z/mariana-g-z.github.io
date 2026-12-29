(() => {
  'use strict';

  /* ================= configuración ================= */
  // En un hosting propio (tu dominio) pon esto en true y los motion graphics,
  // las redes y el video de Vimeo se reproducen dentro de la página.
  // En vistas previas/sandbox los iframes de otros sitios se bloquean, por eso
  // por defecto son tarjetas que abren el enlace en una pestaña nueva.
  const EMBED_INLINE = true;

  const I = window.I18N || { es: {}, en: {} };
  const ROUTE_DESC = Object.keys(I.es).filter(k => k.indexOf('d.') === 0).map(k => k.slice(2));
  let LANG = 'es';
  const tr = k => (I[LANG] && I[LANG][k]) || I.es[k] || '';

  /* ================= rutas ================= */
  const ROUTES = {
    '': [null, null], 'inicio': [null, null], 'home': [null, null],
    'ux': ['ux', null], 'ux-ui': ['ux', null],
    'ux-bamboo': ['ux', 'bamboo'], 'ux-wellness': ['ux', 'wellness'], 'ux-molee': ['ux', 'molee'], 'ux-labfis': ['ux', 'labfis'],
    'av': ['av', null], 'audiovisual': ['av', null],
    'av-motion': ['av', 'motion'], 'av-redes': ['av', 'redes'], 'av-diseno': ['av', 'diseno'], 'av-produccion': ['av', 'produccion'], 'av-foto': ['av', 'foto'],
    'sm-exp': ['sm', 'exp'], 'sm-contacto': ['sm', 'contacto'],
    'sm': ['sm', null], 'sobre-mi': ['sm', null]
  };
  const HASH = { 'null': 'inicio', ux: 'ux-ui', av: 'audiovisual', sm: 'sobre-mi' };

  /* ================= elementos ================= */
  const app = document.getElementById('app');
  const stage = document.getElementById('stage');
  const SECS = ['ux', 'av', 'sm'];
  const Z = { ux: 2, av: 3, sm: 4 };
  const divs = {}, tabs = {};
  SECS.forEach(k => { divs[k] = document.getElementById('d-' + k); tabs[k] = document.getElementById('t-' + k); });

  /* ---- contenido repetido: papel arrugado + clip + descripciones ---- */
  function addPaper(sec) {
    const wrap = document.createElement('div');
    wrap.className = 'paperwrap';
    wrap.dataset.paper = sec;
    wrap.innerHTML = '<div class="paper"></div><img class="clip" src="img/clip.webp" alt="">';
    ROUTE_DESC.filter(k => k.indexOf(sec + '-') === 0).forEach(k => {
      const p = document.createElement('div');
      p.className = 'desc' + (I.es['d.' + k].length > 250 ? ' long' : '');
      p.dataset.desc = k;
      p.innerHTML = '<span class="dt" data-i="d.' + k + '"></span>' + (I.es['m.' + k] ? '<em class="dm" data-i="m.' + k + '"></em>' : '');
      wrap.appendChild(p);
    });
    const content = divs[sec].querySelector('.content');
    content.insertBefore(wrap, content.firstChild);
  }
  addPaper('av'); addPaper('ux');
  // las notas del menú AV quedan sobre el papel
  document.querySelectorAll('.strips').forEach(s => {
    for (let i = 1; i <= 5; i++) {
      const st = document.createElement('i');
      st.className = 'strip';
      st.style.setProperty('--c', `var(--c${i})`);
      st.style.top = [250, 350, 449, 547, 647][i - 1] + 'px';
      st.style.transitionDelay = (i * 0.07) + 's';
      s.appendChild(st);
    }
  });

  /* ---- videos: máscara (sin fondo blanco), reproducción solo en la página activa ---- */
  const VID = {
    'motion-1': [1074, 220, true], 'motion-2': [438, 298], 'motion-3': [406, 270], 'motion-4': [206, 350],
    'redes-1': [192, 388], 'redes-2': [204, 380], 'redes-3': [204, 380], 'redes-4': [292, 384]
  };
  const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><g class="s-off"><path d="M17 9l5 6M22 9l-5 6"/></g><g class="s-on"><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></g></svg>';
  const SPKB = '<button class="spk" type="button" aria-label="Sound">' + SPK + '</button>';
  document.querySelectorAll('.vid[data-v]').forEach(el => {
    const n = el.dataset.v, d = VID[n];
    el.style.aspectRatio = d[0] + '/' + d[1];
    el.innerHTML = '<div class="vmask"><video muted loop playsinline preload="none" src="vid/' + n + '.mp4"></video></div>' + (d[2] ? '' : SPKB);
  });
  document.querySelectorAll('.rv[data-reel]').forEach(el => {
    el.innerHTML = '<video muted loop playsinline preload="none" src="' + el.dataset.reel + '"></video>' + SPKB;
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.spk');
    if (!b) return;
    const v = b.parentElement.querySelector('video');
    const turnOn = v.muted;
    document.querySelectorAll('video').forEach(x => { x.muted = true; });
    document.querySelectorAll('.spk').forEach(x => x.classList.remove('on'));
    if (turnOn) { v.muted = false; v.volume = 0.85; b.classList.add('on'); const p = v.play(); if (p) p.catch(() => {}); }
  });
  function visible(el) {
    const pn = el.closest('.panel');
    return !pn || pn.classList.contains('on');
  }
  function syncVideos() {
    document.querySelectorAll('.pg').forEach(pg => {
      const on = pg.classList.contains('on');
      pg.querySelectorAll('video').forEach(v => {
        if (on && visible(v)) { if (v.preload !== 'auto') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => {}); }
        else { v.pause(); v.muted = true; const b = v.parentElement.querySelector('.spk'); if (b) b.classList.remove('on'); }
      });
      if (!on) pg.scrollTop = 0;
    });
  }

  /* ---- carga perezosa: solo lo de la página que se abre; el resto en ratos libres ---- */
  function hydrate(scope) {
    scope.querySelectorAll('img[data-src]').forEach(im => {
      if (scope !== document && im.closest('.panel') && !im.closest('.panel').classList.contains('on') && scope.classList.contains('pg')) return;
      im.src = im.dataset.src; im.removeAttribute('data-src');
    });
    scope.querySelectorAll('.vid[data-v]:not(.h)').forEach(el => {
      if (!visible(el)) return;
      el.classList.add('h');
      const m = el.firstChild, u = 'url(vid/' + el.dataset.v + '-mask.png)';
      m.style.webkitMaskImage = u; m.style.maskImage = u;
      m.firstChild.poster = 'vid/' + el.dataset.v + '-poster.jpg';
    });
    scope.querySelectorAll('.rv[data-poster]:not(.h)').forEach(el => {
      if (!visible(el)) return;
      el.classList.add('h'); el.firstChild.poster = el.dataset.poster;
    });
  }
  function prefetchAll() {
    const q = Array.from(document.querySelectorAll('img[data-src]'));
    const idle = window.requestIdleCallback || (f => setTimeout(f, 120));
    (function step() {
      const im = q.shift();
      if (!im) return;
      if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); }
      idle(() => setTimeout(step, 60));
    })();
  }
  addEventListener('load', () => setTimeout(prefetchAll, 2500));

  /* ---- pestañas internas ---- */
  document.querySelectorAll('.tabs-inline').forEach(bar => {
    bar.addEventListener('click', e => {
      const b = e.target.closest('button[data-t]');
      if (!b) return;
      const gal = bar.parentElement, i = b.dataset.t;
      bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      gal.querySelectorAll(':scope>.panel').forEach(p => p.classList.toggle('on', p.dataset.p === i));
      hydrate(gal); syncVideos();
    });
  });

  /* ---- visor de imágenes ---- */
  const lb = document.getElementById('lb'), lbi = lb.querySelector('img');
  let lbList = [], lbPos = 0;
  const fullOf = im => im.dataset.full || im.currentSrc || im.src;
  function lbShow() { lbi.src = lbList[lbPos]; lbi.alt = ''; }
  function lbOpen(im) {
    const g = im.dataset.g;
    const els = g ? Array.from(document.querySelectorAll('.zoom[data-g="' + g + '"]')) : [im];
    lbList = els.map(e => e.dataset.full || e.getAttribute('src'));
    lbPos = Math.max(0, els.indexOf(im));
    lb.classList.toggle('single', lbList.length < 2);
    lb.hidden = false; lbShow();
  }
  function lbClose() { lb.hidden = true; lbi.removeAttribute('src'); }
  function lbMove(d) { if (lbList.length < 2) return; lbPos = (lbPos + d + lbList.length) % lbList.length; lbShow(); }
  document.addEventListener('click', e => {
    const z = e.target.closest('img.zoom');
    if (z && !lb.contains(z)) { lbOpen(z); return; }
    if (lb.hidden) return;
    if (e.target.closest('.lb-p')) lbMove(-1);
    else if (e.target.closest('.lb-n')) lbMove(1);
    else if (e.target !== lbi) lbClose();
    else lbMove(1);
  });
  let tx = null;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) lbMove(dx < 0 ? 1 : -1); });

  /* ---- idioma ---- */
  function applyLang(l) {
    LANG = l;
    document.documentElement.lang = l;
    document.querySelectorAll('[data-i]').forEach(el => {
      const v = tr(el.dataset.i);
      if (el instanceof SVGElement) el.textContent = v; else el.innerHTML = v;
    });
    document.querySelectorAll('[data-ia]').forEach(el => {
      const v = tr(el.dataset.ia); el.setAttribute('alt', v); if (el.hasAttribute('title')) el.setAttribute('title', v);
    });
    document.title = tr('title');
    lb.querySelector('.lb-x').setAttribute('aria-label', l === 'en' ? 'Close' : 'Cerrar');
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  document.getElementById('lang').addEventListener('click', () => applyLang(LANG === 'es' ? 'en' : 'es'));

  /* ---- descripción sobre papel dentro de cada página (solo vertical) ---- */
  ROUTE_DESC.forEach(k => {
    const pg = document.querySelector('.pg[data-page="' + k + '"]');
    if (!pg) return;
    const d = document.createElement('div');
    d.className = 'pgpaper rise';
    d.style.setProperty('--i', 6);
    d.innerHTML = '<img src="img/clip.webp" alt=""><p><span data-i="d.' + k + '"></span>' + (I.es['m.' + k] ? '<em class="dm" data-i="m.' + k + '"></em>' : '') + '</p>';
    pg.appendChild(d);
  });

  /* ================= escala =================
     Escritorio/tablet horizontal: diseño de 1280×1080.
     Teléfono / pantallas verticales: diseño de 720 de ancho y alto flexible. */
  let S = 1, OY = 0, HIDE = 1300, PORTRAIT = false, TABH = 88, PTOP = 108, HD = 1080;
  function fit() {
    const W = innerWidth, H = innerHeight;
    PORTRAIT = W / H < 0.95;
    app.classList.toggle('portrait', PORTRAIT);
    if (PORTRAIT) {
      S = Math.min(W / 720, H / 900);
      HD = Math.max(900, H / S);
      OY = 0; TABH = 62; PTOP = 96;
      stage.style.width = '720px'; stage.style.height = HD + 'px';
      stage.style.transform = `translate(${(W - 720 * S) / 2}px,0) scale(${S})`;
      HIDE = HD + 140;
    } else {
      S = Math.min(W / 1280, H / 1080);
      HD = 1080; OY = (H - 1080 * S) / 2; TABH = 88; PTOP = 108;
      stage.style.width = '1280px'; stage.style.height = '1080px';
      stage.style.transform = `translate(${(W - 1280 * S) / 2}px,${OY}px) scale(${S})`;
      HIDE = (H - OY) / S + 140;
    }
    stage.style.setProperty('--hd', HD);
    stage.style.setProperty('--r', HD - 330);
  }

  /* ================= layout de los divisores ================= */
  function layout(sec, sub, keepZ) {
    const L = {};
    const P = PORTRAIT;
    if (!sec) {
      L.ux = { top: P ? HD - 400 : 633, h: P ? 110 : 115, z: Z.ux };
      L.av = { top: P ? HD - 290 : 748, h: P ? 110 : 104, z: Z.av };
      L.sm = { top: P ? HD - 180 : 852, h: 4000, z: Z.sm };
    } else {
      L[sec] = { top: PTOP, h: 4000, z: 1 };
      const o = SECS.filter(k => k !== sec);
      const deep = !!sub;
      L[o[0]] = { top: deep ? HIDE : (P ? HD - 165 : 965), h: 130, z: Z[o[0]] };
      L[o[1]] = { top: deep ? HIDE + 70 : (P ? HD - 100 : 1030), h: 4000, z: Z[o[1]] };
    }
    if (keepZ) L[keepZ].z = 1;
    return L;
  }

  let cur = { sec: null, sub: null };
  function apply(sec, sub, keepZ) {
    const L = layout(sec, sub, keepZ);
    SECS.forEach(k => {
      const d = divs[k], t = tabs[k], l = L[k];
      d.style.top = l.top + 'px';
      d.style.height = l.h + 'px';
      d.style.zIndex = l.z;
      t.style.top = (l.top - TABH) + 'px';
      d.classList.toggle('sel', k === sec);
    });
    app.dataset.sec = sec || '';
    app.dataset.sub = sub || '';
    const key = sec ? (sub ? sec + '-' + sub : sec) : '';
    document.querySelectorAll('.pg').forEach(p => p.classList.toggle('on', p.dataset.page === key));
    document.querySelectorAll('.paperwrap').forEach(p => p.classList.toggle('on', !!sub && p.dataset.paper === sec));
    document.querySelectorAll('.desc').forEach(p => p.classList.toggle('on', p.dataset.desc === key));
    document.querySelectorAll('.note').forEach(n => n.classList.toggle('cur', !!sub && sec === 'av' && n.classList.contains('n-' + sub)));
    const pgOn = document.querySelector('.pg.on'); if (pgOn) hydrate(pgOn);
    syncVideos();
    tabs.ux.setAttribute('aria-current', sec === 'ux');
    tabs.av.setAttribute('aria-current', sec === 'av');
    tabs.sm.setAttribute('aria-current', sec === 'sm');
  }
  function settleZ() {
    SECS.forEach(k => { if (!cur.sec) divs[k].style.zIndex = Z[k]; });
  }

  /* ================= navegación con cola ================= */
  const wait = ms => new Promise(r => setTimeout(r, ms * (window.__slow || 1)));
  let target = null, busy = false;
  async function navigate(t) {
    target = t;
    if (busy) return;
    busy = true;
    while (target) {
      const n = target; target = null;
      if (n.sec === cur.sec && n.sub === cur.sub) continue;
      if (cur.sec && n.sec !== cur.sec) {
        // se regresa el folder a su lugar antes de sacar otro
        const old = cur.sec;
        apply(null, null, old);
        cur = { sec: null, sub: null };
        await wait(720);
        settleZ();
        if (target) continue;
      }
      apply(n.sec, n.sub);
      cur = { sec: n.sec, sub: n.sub };
      await wait(n.sec ? 820 : 720);
      if (!n.sec) settleZ();
    }
    busy = false;
  }
  function parseHash() {
    const k = decodeURIComponent(location.hash.replace(/^#/, '')).toLowerCase();
    const r = ROUTES[k] || ROUTES[''];
    return { sec: r[0], sub: r[1] };
  }
  function go(sec, sub) {
    const name = sec ? (sub ? sec + '-' + sub : HASH[sec]) : HASH['null'];
    if (location.hash.replace(/^#/, '') === name) { navigate({ sec, sub }); return; }
    location.hash = name;
  }
  window.addEventListener('hashchange', () => navigate(parseHash()));

  /* ================= interacción ================= */
  SECS.forEach(k => {
    // pestaña: si ya está abierta, baja un nivel; si no, la abre
    tabs[k].addEventListener('click', e => {
      e.preventDefault();
      if (cur.sec === k) cur.sub ? go(k, null) : go(null, null);
      else go(k, null);
    });
    // cuerpo del divisor (portada o pestañas de abajo)
    divs[k].querySelector('.body').addEventListener('click', () => { if (cur.sec !== k) go(k, null); });
    // efecto "asomar" en portada
    const peek = on => { if (!cur.sec) { tabs[k].classList.toggle('peek', on); divs[k].classList.toggle('peek', on); } };
    [tabs[k], divs[k].querySelector('.body')].forEach(el => {
      el.addEventListener('pointerenter', () => peek(true));
      el.addEventListener('pointerleave', () => peek(false));
    });
  });
  // links internos (notas, stickers): usan el hash; la nota abierta vuelve al menú
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('tab')) return;
    e.preventDefault();
    const k = a.getAttribute('href').slice(1);
    const r = ROUTES[k] || ROUTES[''];
    if (a.classList.contains('note') && cur.sec === r[0] && cur.sub === r[1]) { go(r[0], null); return; }
    go(r[0], r[1]);
  });
  document.addEventListener('keydown', e => {
    if (!lb.hidden) { if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowRight') lbMove(1); else if (e.key === 'ArrowLeft') lbMove(-1); return; }
    if (e.key === 'Escape' && cur.sec) { cur.sub ? go(cur.sec, null) : go(null, null); }
  });

  /* ---- stickers de "Mis Proyectos" ---- */
  const cluster = document.getElementById('cluster');
  const cap = document.getElementById('cl-cap');
  const CIR = [
    { id: 'bamboo', x: 752, r: 198, to: 'bamboo', name: 'Bamboo Study' },
    { id: 'wellness', x: 486, r: 198, to: 'wellness', name: 'Well-ness' },
    { id: 'molee', x: 205, r: 198, to: 'molee', name: 'Molee' }
  ];
  function hit(e) {
    const r = cluster.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 952, y = (e.clientY - r.top) / r.height * 406;
    return CIR.find(c => Math.hypot(x - c.x, y - 203) <= c.r) || null;
  }
  let hovered = null;
  cluster.addEventListener('pointermove', e => {
    const c = hit(e);
    if (c === hovered) return;
    hovered = c;
    cluster.querySelectorAll('.cl').forEach(el => el.classList.toggle('hov', !!c && el.classList.contains('cl-' + c.id)));
    cluster.style.cursor = c ? 'pointer' : 'default';
    cap.textContent = c ? c.name : '';
    cap.classList.toggle('show', !!c);
  });
  cluster.addEventListener('pointerleave', () => {
    hovered = null; cap.classList.remove('show');
    cluster.querySelectorAll('.cl').forEach(el => el.classList.remove('hov'));
  });
  cluster.addEventListener('click', e => { const c = hit(e); if (c) go('ux', c.to); });

  /* ---- embeds opcionales ---- */
  if (EMBED_INLINE) {
    document.querySelectorAll('.embed[data-embed]').forEach(a => {
      const f = document.createElement('iframe');
      f.loading = 'lazy'; f.allowFullscreen = true; f.setAttribute('allow', 'fullscreen');
      f.src = a.dataset.embed;
      a.textContent = '';
      a.removeAttribute('href');
      a.style.background = '#000';
      a.appendChild(f);
    });
  }

  /* ================= arranque ================= */
  let saved = null; try { saved = localStorage.getItem('lang'); } catch (e) {}
  const want = saved || ((navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es');
  applyLang(want);
  fit();
  let resizeT;
  addEventListener('resize', () => {
    fit();
    app.classList.add('no-anim');
    apply(cur.sec, cur.sub, null);
    clearTimeout(resizeT);
    resizeT = setTimeout(() => app.classList.remove('no-anim'), 120);
  });

  const start = parseHash();
  app.classList.add('no-anim');
  // entrada: los divisores suben desde abajo
  apply(null, null);
  SECS.forEach(k => {
    divs[k].style.top = HIDE + 'px';
    tabs[k].style.top = HIDE + 'px';
  });
  void app.offsetWidth;
  requestAnimationFrame(() => {
    app.classList.remove('no-anim');
    requestAnimationFrame(() => {
      cur = { sec: null, sub: null };
      apply(null, null);
      if (start.sec) {
        setTimeout(() => navigate(start), 900);
      }
    });
  });
  window.__nav = (r) => { const x = ROUTES[r] || ROUTES['']; navigate({ sec: x[0], sub: x[1] }); };
})();
