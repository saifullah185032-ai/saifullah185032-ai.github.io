(function () {
  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  var themeBtn = document.getElementById('theme-btn');
  function paint() { if (themeBtn) themeBtn.textContent = root.getAttribute('data-theme') === 'light' ? '☾' : '☀'; }
  paint();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next); try { localStorage.setItem('theme', next); } catch (e) {} paint();
  });

  var menu = document.getElementById('menu-btn'), nav = document.getElementById('site-nav');
  if (menu && nav) {
    menu.addEventListener('click', function () { var o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  }

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  var links = document.querySelectorAll('.nav nav a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { links.forEach(function (l) { l.classList.remove('active'); }); map[e.target.id].classList.add('active'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // Show a GitHub link only if the repo exists. Only a 404 counts as missing (a 403 rate limit does not).
  document.querySelectorAll('.repo-pending').forEach(function (link) {
    fetch('https://api.github.com/repos/saifullah185032-ai/' + link.getAttribute('data-repo'))
      .then(function (r) { if (r.status === 404) { throw new Error('missing'); } })
      .catch(function (e) { if (e.message === 'missing') { link.removeAttribute('href'); link.textContent = 'Repository coming soon'; link.classList.add('disabled-link'); } });
  });
})();

/* ---- interactive layer ---- */
(function () {
  var root = document.documentElement, themeBtn = document.getElementById('theme-btn');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; }

  // scroll progress + back to top
  var bar = mk('div', 'progress'), top = mk('button', 'to-top', '↑'); top.setAttribute('aria-label', 'Back to top');
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  function onScroll() { var h = document.documentElement; var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); bar.style.width = (p * 100) + '%'; top.classList.toggle('show', h.scrollTop > 700); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // toast + copy email
  var toast = mk('div', 'toast'); function say(t) { toast.textContent = t; toast.classList.add('show'); setTimeout(function () { toast.classList.remove('show'); }, 1800); }
  var cp = document.getElementById('copy-email');
  if (cp) cp.addEventListener('click', function () {
    var m = cp.getAttribute('data-email');
    (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () { say('Email copied'); }, function () { say(m); });
  });

  // count-up stats
  function count(el) {
    var m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/); if (!m || reduce) return;
    var end = parseFloat(m[1]), dec = (m[1].split('.')[1] || '').length, suf = m[2], t0 = null;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1100), v = end * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(step); }
    el.textContent = (0).toFixed(dec) + suf; requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    document.querySelectorAll('.stat b, .mini b, .live-value').forEach(function (el) { co.observe(el); });
  }

  // typed hero terminal
  var code = document.querySelector('.hero-card pre code');
  if (code && !reduce && document.getElementById('net')) {
    var lines = code.innerHTML.split('\n'); code.innerHTML = lines.map(function (l, i) { return '<span class="ln" style="animation-delay:' + (i * 0.16 + .3) + 's">' + (l || ' ') + '</span>'; }).join('') + '<span class="cursor"></span>';
  }

  // spotlight on cards
  document.querySelectorAll('.card, .featured, .skill-grid div, .cert-list li, .more a').forEach(function (el) {
    el.classList.add('spot');
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  // skills to chips
  document.querySelectorAll('.skill-grid p').forEach(function (p) {
    if (p.textContent.indexOf(' · ') < 0) return;
    var wrap = document.createElement('div'); wrap.className = 'chips';
    p.textContent.split(' · ').forEach(function (s) { var sp = document.createElement('span'); sp.textContent = s.trim(); wrap.appendChild(sp); });
    if (p.closest('#skills')) p.replaceWith(wrap);
  });

  // project filters
  var fb = document.querySelectorAll('.chip-btn[data-filter]'), cards = document.querySelectorAll('.featured[data-cat]');
  fb.forEach(function (b) { b.addEventListener('click', function () {
    fb.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
    var f = b.getAttribute('data-filter');
    cards.forEach(function (c) { var show = f === 'all' || c.getAttribute('data-cat').split(' ').indexOf(f) > -1; c.hidden = !show; if (show) { c.classList.remove('fade'); void c.offsetWidth; c.classList.add('fade'); c.classList.add('in'); } });
  }); });

  // lightbox for diagrams
  var lb = mk('div', 'lightbox', '<button aria-label="Close">×</button><img alt="">'), lbi = lb.querySelector('img');
  function close() { lb.classList.remove('open'); }
  document.querySelectorAll('.featured .art img, .diagram img').forEach(function (img) {
    img.classList.add('zoomable'); img.title = 'Click to enlarge';
    img.addEventListener('click', function (e) { e.preventDefault(); lbi.src = img.src; lbi.alt = img.alt; lb.classList.add('open'); });
  });
  lb.addEventListener('click', close); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // hero network canvas
  var cv = document.getElementById('net');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d'), W, H, pts = [], mouse = { x: -999, y: -999 }, run = true, col;
    function size() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; var n = Math.min(70, Math.floor(W * H / 16000)); pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }); col = getComputedStyle(root).getPropertyValue('--accent').trim() || '#6ee7d8'; }
    function draw() {
      if (run) {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = col; ctx.strokeStyle = col;
        pts.forEach(function (p) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fill(); });
        for (var i = 0; i < pts.length; i++) {
          for (var j = i + 1; j < pts.length; j++) { var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy); if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .35; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); } }
          var mx = pts[i].x - mouse.x, my = pts[i].y - mouse.y, md = Math.sqrt(mx * mx + my * my); if (md < 160) { ctx.globalAlpha = (1 - md / 160) * .6; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    }
    size(); draw(); window.addEventListener('resize', size);
    cv.parentElement.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (es) { run = es[0].isIntersecting; }).observe(cv);
    if (themeBtn) themeBtn.addEventListener('click', function () { setTimeout(function () { col = getComputedStyle(root).getPropertyValue('--accent').trim(); }, 50); });
  }
})();

/* ---- demos ---- */
(function () {
  // NetShield score calculator
  var calc = document.getElementById('calc');
  if (calc) {
    var ids = ['c', 'h', 'm', 'l'], pts = [25, 12, 5, 1], ring = document.getElementById('ring');
    function upd() {
      var n = ids.map(function (i) { var v = +document.getElementById('s-' + i).value; document.getElementById('v-' + i).textContent = v; return v; });
      var ded = n.reduce(function (a, v, i) { return a + v * pts[i]; }, 0), sc = Math.max(0, 100 - ded);
      var g = sc >= 90 ? 'A' : sc >= 75 ? 'B' : sc >= 60 ? 'C' : sc >= 40 ? 'D' : 'F';
      document.getElementById('score').textContent = sc; document.getElementById('grade').textContent = 'Grade ' + g;
      ring.style.strokeDashoffset = 326.7 * (1 - sc / 100);
      ring.style.stroke = sc >= 75 ? 'var(--accent)' : sc >= 60 ? '#f5b942' : '#f87171';
      document.getElementById('calc-text').textContent = '100 − (' + n[0] + '×25 + ' + n[1] + '×12 + ' + n[2] + '×5 + ' + n[3] + '×1) = ' + sc;
    }
    ids.forEach(function (i) { document.getElementById('s-' + i).addEventListener('input', upd); }); upd();
  }
  // Reelsmith path picker
  var pk = document.getElementById('picker');
  if (pk) {
    var out = document.getElementById('pick-out');
    function pick() {
      var on = [].slice.call(pk.querySelectorAll('input:checked')).map(function (i) { return i.value; });
      function has(x) { return on.indexOf(x) > -1; }
      var cls = '', pill, name, why;
      if (!on.length) { pill = 'Nothing selected'; name = 'Pick one or more edits'; why = 'The result appears here.'; }
      else if (has('shuffle')) { cls = 'shuffle'; pill = 'Large-video shuffle'; name = 'Section by section'; why = 'The video is split into sections, shuffled and encoded in parallel, then joined without re-encoding. Disk use stays around two sections. Other edits you picked are applied in the same pass.'; }
      else if (has('captions') || has('shape') || has('exact') || has('frames')) { cls = 'direct'; pill = 'Direct export'; name = 'One pass, re-encoded once'; why = 'Captions, a new shape or size, an exact cut or removed frames need a re-encode. Reelsmith does it in a single pass, using the graphics card when available, and writes only the finished file.'; }
      else { cls = 'fast'; pill = 'Fast copy'; name = 'Seconds, no quality loss'; why = 'Only trimming or changing the sound: the picture is copied, not re-encoded, so even hours of video take seconds and need almost no disk space.'; }
      out.className = 'pick-out ' + cls; out.innerHTML = '<span class="pill">' + pill + '</span><b>' + name + '</b><p>' + why + '</p>';
    }
    pk.addEventListener('change', pick);
  }
  // Stack explorer
  var ep = document.getElementById('ex-p');
  if (ep) {
    var data = { 'NetShield': ['C#', '.NET 10', 'WPF', 'Python', 'FastAPI', 'Nmap', 'NVD · EPSS', 'SQLite'], 'RAGForge': ['C#', '.NET 9', 'RAG', 'Ollama', 'Qdrant', 'Hybrid search', 'Docker'], 'Reelsmith': ['C#', 'WPF', 'FFmpeg', 'Installer', 'Licensing'], 'Terminal Archiver': ['C#', '.NET 10', 'Windows Service', 'Resilience', 'Deployment'], 'YouTube AI Studio': ['C#', '.NET 10', 'WPF', 'Ollama', 'FFmpeg', 'SQLite', 'YouTube API'] };
    var all = []; Object.keys(data).forEach(function (k) { data[k].forEach(function (t) { if (all.indexOf(t) < 0) all.push(t); }); });
    var et = document.getElementById('ex-t'), note = document.getElementById('ex-note'), cur = null;
    Object.keys(data).forEach(function (k) { var b = document.createElement('button'); b.className = 'chip-btn'; b.textContent = k; b.dataset.k = k; ep.appendChild(b); });
    all.forEach(function (t) { var s = document.createElement('span'); s.textContent = t; et.appendChild(s); });
    function reset() { ep.querySelectorAll('.chip-btn').forEach(function (b) { b.classList.remove('on'); }); et.querySelectorAll('span').forEach(function (s) { s.classList.remove('on'); }); et.classList.remove('dim'); }
    ep.addEventListener('click', function (e) {
      var b = e.target.closest('.chip-btn'); if (!b) return; var same = cur === b.dataset.k; reset(); if (same) { cur = null; note.textContent = 'Select a project to see the technologies it uses, or a technology to see where it is used.'; return; }
      cur = b.dataset.k; b.classList.add('on'); et.classList.add('dim'); et.querySelectorAll('span').forEach(function (s) { if (data[cur].indexOf(s.textContent) > -1) s.classList.add('on'); }); note.textContent = cur + ' uses ' + data[cur].length + ' of these.';
    });
    et.addEventListener('click', function (e) {
      var s = e.target.closest('span'); if (!s) return; reset(); cur = null; s.classList.add('on'); et.classList.add('dim'); var t = s.textContent;
      var used = Object.keys(data).filter(function (k) { return data[k].indexOf(t) > -1; }); ep.querySelectorAll('.chip-btn').forEach(function (b) { if (used.indexOf(b.dataset.k) > -1) b.classList.add('on'); });
      note.textContent = t + ' appears in: ' + used.join(', ') + '.';
    });
  }
})();

/* ---- YouTube AI Studio quality gate demo ---- */
(function () {
  var inp = document.getElementById('gate-in'); if (!inp) return;
  function upd() {
    var s = +inp.value, n = Math.max(3, Math.floor(s / 30)), m = Math.floor(s / 60), r = s % 60;
    document.getElementById('gate-len').textContent = (m ? m + ' min' : '') + (m && r ? ' ' : '') + (r ? r + ' s' : '');
    document.getElementById('gate-n').textContent = n;
    document.getElementById('gate-text').textContent = 'max(3, ' + s + ' s ÷ 30) = ' + n;
  }
  inp.addEventListener('input', upd); upd();
})();

/* ---- screenshot gallery ---- */
(function () {
  var g = document.getElementById('gallery'); if (!g) return;
  var img = document.getElementById('gal-img'), cap = document.getElementById('gal-cap'), tabs = g.querySelectorAll('.gal-tab');
  tabs.forEach(function (t) { t.addEventListener('click', function () {
    tabs.forEach(function (x) { x.classList.remove('on'); }); t.classList.add('on'); img.classList.add('swap');
    setTimeout(function () { img.src = t.dataset.src; img.alt = t.dataset.alt; cap.textContent = t.dataset.cap; img.classList.remove('swap'); }, 180);
  }); });
  img.addEventListener('click', function () { var lb = document.querySelector('.lightbox'); if (!lb) return; lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; lb.classList.add('open'); });
})();

/* ---- self-recovery decider (rules from the app's recovery logic) ---- */
(function () {
  var d = document.getElementById('decider'); if (!d) return;
  var rules = {
    closed:   ['resume', 'Resume', 'Picks up where it stopped', 'The run is marked Interrupted. You can resume it, and the scheduler resumes unfinished runs from the last two days by itself when the app starts (up to two per channel). Finished stages are kept.'],
    timeout:  ['resume', 'Resume after a wait', 'Waits about 10, 20, then 30 seconds', 'A timeout, lost connection, busy model, rate limit or server error is treated as temporary. The run resumes after a growing wait, for at most three automatic attempts.'],
    'nosrc-auto': ['idea', 'Try another idea', 'Moves to the next best idea', 'Because the app chose the idea and no script exists yet, it tries simpler searches and then the next best idea. Work done after a script exists is never thrown away for a new idea.'],
    'nosrc-user': ['stop', 'Stops and tells you', 'No automatic retry', 'You typed the topic, so the app will not swap it. It asks for a plainer topic, a broader one, a shorter length or your own source text.'],
    stall:    ['resume', 'Stops the stuck step', 'Then resumes after 5 seconds', 'Long steps report after every scene or call, so 25 quiet minutes means a hung model, download or FFmpeg. The step is cancelled and the run resumes, within the same three attempts.'],
    slow:     ['resume', 'Falls back to a smaller model', 'Only after a real failure, and it says so', 'The model you chose is always used first. Only if it really fails with a slowness or memory problem does the run switch to a smaller installed model. Loops, a stopped Ollama or a missing model never trigger a swap.'],
    missing:  ['stop', 'Stops at once', 'Instead of failing minutes later', 'A preflight check finds the missing model before any work starts and tells you how to download it or choose another, then you press Resume.'],
    cap:      ['stop', 'Stops, not retried', 'A setting, not a fault', 'The daily cap on automatic runs per channel (default 3, configurable) is the app\'s own safety limit. Paused channels, a missing voice and cancelled runs are also never retried.']
  };
  var out = document.getElementById('dec-out');
  function show(k) { var r = rules[k]; out.className = 'dec-out ' + r[0]; out.innerHTML = '<span class="pill">' + r[1] + '</span><b>' + r[2] + '</b><p>' + r[3] + '</p>'; }
  d.querySelectorAll('.dec-btn').forEach(function (b) { b.addEventListener('click', function () { d.querySelectorAll('.dec-btn').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); show(b.dataset.k); }); });
  show('closed');
})();
