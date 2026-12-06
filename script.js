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
