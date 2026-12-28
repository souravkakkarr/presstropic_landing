/* Home page only: the theme switch, the header line and the "No internet?" example.
   Menus, FAQ, reveal and the demo form are in site.js. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* Light is the default; a visitor's own choice is remembered on their device. */
  var btn = document.getElementById('themeBtn');
  var bar = document.querySelector('meta[name="theme-color"]');
  function show(dark) {
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    if (bar) bar.content = dark ? '#0d0d0d' : '#fbfaf7';
    if (btn) { btn.title = dark ? 'Switch to light theme' : 'Switch to dark theme'; btn.setAttribute('aria-label', btn.title); }
  }
  show(root.getAttribute('data-theme') === 'dark');
  if (btn) btn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    show(dark);
    try { localStorage.setItem('pt-theme', dark ? 'dark' : 'light'); } catch (e) { /* private window: this visit only */ }
  });

  /* a hairline under the header once the page has moved */
  var head = document.querySelector('header'), edge = document.getElementById('top-edge');
  if (head && edge && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { head.classList.toggle('stuck', !es[0].isIntersecting); }).observe(edge);
  }

  /* No internet: work waits on the tablet, then goes out when the connection is back */
  var cut = document.getElementById('cutNet'), log = document.getElementById('netLog');
  if (cut && log) cut.addEventListener('click', function () {
    var off = log.classList.toggle('off');
    cut.textContent = off ? 'Bring it back' : 'Cut the internet';
    log.querySelector('.net').textContent = off ? 'Offline' : 'Online';
    [].forEach.call(log.querySelectorAll('li .live'), function (s) { s.textContent = off ? 'Waiting' : 'Sent'; });
  });
})();
