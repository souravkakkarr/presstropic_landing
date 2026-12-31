/* Presstropic website: shared behaviour for every page.
   Theme, menus, reveal-on-scroll, smooth in-page links, the ERP's module
   list, the offline example, the FAQ, the legal pages' index and the form. */

(function () {
  'use strict';

  /* ── Motion helpers ────────────────────────────────────────────────────
     Anything a click changes moves from the old state to the new one. Sizes are read
     once, before the animation starts; what moves is transform, opacity and clip-path.
     Visitors who ask for less motion get the plain change. */
  var EASE = 'cubic-bezier(.3,.7,.2,1)';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function moves() { return !calm.matches && 'animate' in document.documentElement; }

  /* new words roll in as the old ones roll out, inside a box that keeps its size */
  function roll(el, text) {
    var old = el.querySelector(':scope > .roll:not(.gone)');
    var was = old ? old.textContent : el.textContent;
    if (was === text) return;
    if (!moves()) { el.textContent = text; return; }
    [].forEach.call(el.querySelectorAll('.gone'), function (g) { g.remove(); });
    if (!old) { old = document.createElement('span'); old.className = 'roll'; old.textContent = was; el.textContent = ''; el.appendChild(old); }
    var now = document.createElement('span'); now.className = 'roll'; now.textContent = text;
    el.classList.add('rolls'); el.appendChild(now);
    old.classList.add('gone'); old.setAttribute('aria-hidden', 'true');
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90%)', opacity: 0 }], { duration: 260, easing: EASE, fill: 'forwards' })
      .onfinish = function () { old.remove(); };
    now.animate([{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: EASE });
  }

  /* the highlight behind the chosen button slides to the next one */
  function pill(row, attr) {
    var mark = document.createElement('i'); mark.className = 'pill'; mark.setAttribute('aria-hidden', 'true');
    row.insertBefore(mark, row.firstChild); row.classList.add('has-pill');
    function place() {
      var on = row.querySelector('[' + attr + '="true"]');
      if (!on || !on.offsetWidth) return;
      mark.style.width = on.offsetWidth + 'px'; mark.style.height = on.offsetHeight + 'px';
      mark.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
    }
    place();
    requestAnimationFrame(function () { requestAnimationFrame(function () { mark.classList.add('go'); }); });
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(row);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    return place;
  }

  /* waits for a picture that is about to be shown, but never longer than `most` ms */
  function ready(img, most) {
    if (!img) return Promise.resolve();
    img.loading = 'eager';
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return Promise.race([
      img.decode ? img.decode().catch(function () {}) : new Promise(function (ok) { img.onload = img.onerror = ok; }),
      new Promise(function (ok) { setTimeout(ok, most); })
    ]);
  }
  function themed(box) { return box.querySelector(document.documentElement.getAttribute('data-theme') === 'dark' ? 'img.on-dark' : 'img.on-light'); }

  /* ── Theme ─────────────────────────────────────────────────────────────
     Light is the default; a visitor's own choice is remembered on their device. */
  (function () {
    var root = document.documentElement, btn = document.getElementById('themeBtn');
    var bar = document.querySelector('meta[name="theme-color"]');
    function show(dark) {
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      if (bar) bar.content = dark ? '#0d0d0d' : '#fbfaf7';
      if (btn) { btn.title = dark ? 'Switch to light theme' : 'Switch to dark theme'; btn.setAttribute('aria-label', btn.title); }
    }
    show(root.getAttribute('data-theme') === 'dark');
    var busy = false;
    /* the other theme's pictures that are on screen, loaded and unpacked before they are needed */
    function pictures(dark, most) {
      var h = window.innerHeight;
      return [].filter.call(document.querySelectorAll(dark ? 'main img.on-dark' : 'main img.on-light'), function (i) {
        var box = i.closest('.shot,.dev,.hero-dev,.lead-pic,.app'), r = box && box.getBoundingClientRect();
        return r && r.height && r.bottom > 0 && r.top < h;
      }).map(function (i) { return ready(i, most); });
    }
    if (btn) ['pointerenter', 'pointerdown', 'focus'].forEach(function (n) {
      btn.addEventListener(n, function () { if (!busy) pictures(root.getAttribute('data-theme') !== 'dark', 0); });
    });
    if (btn) btn.addEventListener('click', function () {
      if (busy) return;
      var dark = root.getAttribute('data-theme') !== 'dark';
      if (!document.startViewTransition || !moves()) show(dark);
      else {
        /* The new theme opens as a circle from the button. The circle is a round box that grows while
           the page inside it shrinks by the same amount, so the browser only moves two ready pictures
           and never repaints the page (an animated clip-path repainted all of it on every frame). */
        busy = true;
        Promise.all(pictures(dark, 350)).then(function () {
          var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          var far = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))) + 120;
          root.style.setProperty('--tx', x + 'px'); root.style.setProperty('--ty', y + 'px'); root.style.setProperty('--tr', far + 'px');
          root.classList.add('to-theme');
          var vt = document.startViewTransition(function () { root.classList.add('theme-in'); show(dark); });
          vt.ready.then(function () {
            var box = [], page = [], n = 60, first = 22 / far;
            for (var i = 0; i <= n; i++) {
              var t = i / n, k = first + (1 - first) * (t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);
              box.push({ transform: 'scale(' + k + ')' }); page.push({ transform: 'scale(' + 1 / k + ')' });
            }
            root.animate(box, { duration: 640, fill: 'both', pseudoElement: '::view-transition-group(theme-in)' });
            root.animate(page, { duration: 640, fill: 'both', pseudoElement: '::view-transition-new(theme-in)' });
          }).catch(function () {});
          vt.finished.finally(function () { root.classList.remove('to-theme', 'theme-in'); busy = false; });
        });
      }
      try { localStorage.setItem('pt-theme', dark ? 'dark' : 'light'); } catch (e) { /* private window: this visit only */ }
    });
    /* a hairline under the header once the page has moved */
    var head = document.querySelector('header'), edge = document.getElementById('top-edge');
    if (head && edge && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { head.classList.toggle('stuck', !es[0].isIntersecting); }).observe(edge);
    }
  })();

  /* ── Scroll position ───────────────────────────────────────────────────
     A refresh always lands at the top. A visit that arrives with a #section
     (for example /#inquiry from a product page) scrolls to that section once
     the page is ready, then removes the hash so the address bar stays clean. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var arrivalHash = location.hash ? location.hash.slice(1) : '';
  function settleScroll() {
    var target = arrivalHash ? document.getElementById(arrivalHash) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      history.replaceState(null, '', location.pathname + location.search);
    } else {
      window.scrollTo(0, 0);
    }
  }
  if (window.__ptReady) settleScroll();
  else window.addEventListener('pt-ready', settleScroll, { once: true });

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── Header menus (Products, Sign in) ──────────────────────────────────
     Open on hover for a mouse, on click/tap for everyone, close on Escape or
     an outside click. */
  var menus = [].slice.call(document.querySelectorAll('.nav-dd'));
  function closeAll(except) {
    menus.forEach(function (m) {
      if (m !== except) {
        m.classList.remove('open');
        var b = m.querySelector(':scope > button');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
  }
  menus.forEach(function (m) {
    var btn = m.querySelector(':scope > button');
    var hoverTimer = null;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function open() { closeAll(m); m.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    function close() { m.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      /* the mouse has already opened it by hovering, so its click never closes it */
      if (m.classList.contains('open') && !(fine && e.detail)) close(); else open();
    });
    if (fine) {
      m.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); open(); });
      m.addEventListener('mouseleave', function () { hoverTimer = setTimeout(close, 160); });
    }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-dd')) closeAll();
  });

  /* Mobile menu sheet */
  var menuBtn = document.getElementById('menuBtn');
  var sheet = document.getElementById('mSheet');
  function setSheet(open) {
    if (!sheet || !menuBtn) return;
    sheet.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) {
    /* three lines that fold into a cross (site.css) */
    menuBtn.innerHTML = '<svg class="bars" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 12h16"/><path d="M4 12h16"/><path d="M4 12h16"/></svg>';
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setSheet(!sheet.classList.contains('open'));
    });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setSheet(false); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); setSheet(false); }
  });

  /* ── Smooth in-page links ──────────────────────────────────────────────
     Links to a section of the page already open scroll smoothly and never
     push a #hash into the address bar. Links to another page navigate. */
  document.querySelectorAll('a[href*="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var url;
      try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      var id = url.hash.slice(1);
      e.preventDefault();
      var target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ── Reveal on scroll ──────────────────────────────────────────────────*/
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    var startReveal = function () {
      document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    };
    if (window.__ptReady || !document.documentElement.classList.contains('pt-loading')) startReveal();
    else window.addEventListener('pt-ready', startReveal, { once: true });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ── The line beside the job's steps ───────────────────────────────────
     Filled down to 60% of the screen's height. CSS does this by itself (site.css, .steps::after);
     this is only for browsers without scroll timelines. */
  (function () {
    var box = document.querySelector('.steps');
    if (!box || (window.CSS && CSS.supports('animation-timeline:view()')) ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var waiting = false;
    function draw() {
      waiting = false;
      var r = box.getBoundingClientRect();
      box.style.setProperty('--fill', Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)).toFixed(4));
    }
    function ask() { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  })();

  /* ── FAQ accordion ─────────────────────────────────────────────────────
     Animates <details> open and close; only one answer is open at a time. */
  (function () {
    var items = [].slice.call(document.querySelectorAll('.faq-item'));
    var PAD = '20px';
    function part(det) { return det.querySelector('p'); }
    function closeItem(det) {
      var content = part(det);
      if (!det.open) return;
      if (det.dataset.animating) { det.dataset.closeAfter = '1'; return; }
      det.dataset.animating = '1';
      content.style.height = content.offsetHeight + 'px';
      content.style.paddingBottom = PAD; content.style.opacity = '1';
      requestAnimationFrame(function () {
        content.style.height = '0px'; content.style.paddingBottom = '0px'; content.style.opacity = '0';
      });
      content.addEventListener('transitionend', function te(ev) {
        if (ev.propertyName !== 'height') return;
        det.open = false; content.style.opacity = ''; delete det.dataset.animating;
        content.removeEventListener('transitionend', te);
      });
    }
    function openItem(det) {
      var content = part(det);
      items.forEach(function (other) { if (other !== det) closeItem(other); });
      delete det.dataset.closeAfter;
      det.dataset.animating = '1';
      det.open = true;
      var target = content.scrollHeight;
      content.style.height = '0px'; content.style.paddingBottom = '0px'; content.style.opacity = '0';
      requestAnimationFrame(function () {
        content.style.height = target + 'px'; content.style.paddingBottom = PAD; content.style.opacity = '1';
      });
      content.addEventListener('transitionend', function te(ev) {
        if (ev.propertyName !== 'height') return;
        content.style.height = ''; content.style.paddingBottom = ''; content.style.opacity = '';
        delete det.dataset.animating; content.removeEventListener('transitionend', te);
        if (det.dataset.closeAfter) { delete det.dataset.closeAfter; closeItem(det); }
      });
    }
    items.forEach(function (det) {
      var sum = det.querySelector('summary');
      if (!sum || !part(det)) return;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (det.dataset.animating) return;
        if (det.open) closeItem(det); else openItem(det);
      });
    });
  })();

  /* ── Phone field: country flag, dial code and live formatting ──────────
     The library (about 300 KB, and its stylesheet) is fetched only once the visitor
     starts on the form or the phone field itself is on screen, never on page load, so
     it does not compete with the pictures on a slow connection. */
  (function () {
    var input = document.getElementById('phone');
    if (!input) return;
    var started = false;
    function setup() {
      var typing = document.activeElement === input;
      window.__iti = window.intlTelInput(input, {
        initialCountry: 'in',
        separateDialCode: true,
        formatOnDisplay: true,
        nationalMode: false,
        countryOrder: ['in', 'ae', 'us', 'gb', 'np', 'bd', 'pk', 'lk', 'sg'],
        loadUtils: function () { return Promise.resolve(); }
      });
      /* the library moves the field, which drops the cursor: give it back */
      if (typing) input.focus();
    }
    function load() {
      if (started) return;
      started = true;
      if (window.intlTelInput) { setup(); return; }
      if (!document.querySelector('link[data-iti]')) {
        var css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = '/assets/intl-tel-input/css/intlTelInput.min.css';
        css.setAttribute('data-iti', '');
        document.head.appendChild(css);
      }
      var s = document.createElement('script');
      s.src = '/assets/intl-tel-input/js/intlTelInputWithUtils.min.js';
      s.async = true;
      s.onload = setup;
      document.head.appendChild(s);
    }
    (input.form || input).addEventListener('focusin', load, { once: true });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); load(); }
      });
      if (document.readyState === 'complete') io.observe(input);
      else window.addEventListener('load', function () { io.observe(input); });
    }
  })();

  /* ── WhatsApp button steps aside while the demo form is on screen ──────*/
  (function () {
    var wa = document.querySelector('.wa-btn'), form = document.getElementById('inquiryForm');
    if (!wa || !form || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { wa.classList.toggle('away', es[0].isIntersecting); })
      .observe(form);
    /* and is only its icon beside the offline scene, so it never covers the office's list */
    var scene = document.querySelector('.scene');
    if (scene) new IntersectionObserver(function (es) { wa.classList.toggle('small', es[0].isIntersecting); }).observe(scene);
  })();

  /* ── Inquiry form ──────────────────────────────────────────────────────
     Submits in the background and shows a blocking overlay on success, so no
     query parameter ever lands in the address bar. */
  (function () {
    var form = document.getElementById('inquiryForm');
    var overlay = document.getElementById('successOverlay');
    if (!form || !overlay) return;
    function closeOverlay() { overlay.classList.remove('show'); }
    document.getElementById('ovClose').addEventListener('click', closeOverlay);
    document.getElementById('ovCloseBtn').addEventListener('click', closeOverlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeOverlay(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });

    var errOverlay = document.getElementById('errorOverlay');
    function showError(msg) {
      if (msg) document.getElementById('ovErrMsg').textContent = msg;
      errOverlay.classList.add('show');
    }
    function closeError() { errOverlay.classList.remove('show'); }
    if (errOverlay) {
      document.getElementById('ovErrClose').addEventListener('click', closeError);
      document.getElementById('ovErrCloseBtn').addEventListener('click', closeError);
      errOverlay.addEventListener('click', function (e) { if (e.target === errOverlay) closeError(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeError(); });
    }

    /* Anti-spam: the server ignores anything submitted within 4 seconds of
       page load. Cloudflare Turnstile stays OFF while the site key is empty;
       to turn it on, paste the SITE key here and put the SECRET key in the
       server's .env as TURNSTILE_SECRET. */
    var started = document.getElementById('formStarted');
    function stampStart() { if (started) started.value = String(Date.now()); }
    stampStart();
    var TURNSTILE_SITEKEY = '';
    var tsId = null;
    if (TURNSTILE_SITEKEY) {
      window.__ptTsLoad = function () {
        tsId = window.turnstile.render('#tsWidget', { sitekey: TURNSTILE_SITEKEY, theme: 'light' });
      };
      var tsScript = document.createElement('script');
      tsScript.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__ptTsLoad';
      tsScript.async = true; tsScript.defer = true;
      document.head.appendChild(tsScript);
    }
    function resetTurnstile() { if (tsId !== null && window.turnstile) window.turnstile.reset(tsId); }

    var consentBoxes = [document.getElementById('accept_terms'), document.getElementById('accept_privacy')];
    consentBoxes.forEach(function (cb) {
      if (!cb) return;
      cb.addEventListener('change', function () { cb.closest('.consent-row').classList.toggle('err', !cb.checked); });
      cb.addEventListener('invalid', function () { cb.closest('.consent-row').classList.add('err'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var missing = consentBoxes.filter(function (cb) { return cb && !cb.checked; });
      if (missing.length) {
        missing.forEach(function (cb) { cb.closest('.consent-row').classList.add('err'); });
        missing[0].focus();
        return;
      }
      var phone = document.getElementById('phone');
      if (window.__iti && phone) {
        var full = window.__iti.getNumber();
        if (full) phone.value = full;
      }
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; roll(btn, 'Sending…'); }
      fetch(form.getAttribute('action') || '/submit', {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'fetch' }
      }).then(function (res) {
        return res.json().catch(function () { return { ok: res.ok }; })
          .then(function (data) { return { ok: res.ok && data && data.ok, error: data && data.error }; });
      }).then(function (result) {
        if (result.ok) {
          form.reset();
          stampStart();
          overlay.classList.add('show');
        } else {
          showError(result.error);
        }
      }).catch(function () {
        showError("Sorry — we couldn't reach the server. Please check your connection and try again, or email info@presstropic.com.");
      }).finally(function () {
        resetTurnstile();
        if (btn) { btn.disabled = false; roll(btn, original); }
      });
    });
  })();

  /* ── ERP modules: pick one from the list, see its screen ───────────────
     Without the script every module is simply shown one under the other. */
  (function () {
    var tabs = [].slice.call(document.querySelectorAll('.mod-tabs [role="tab"]'));
    if (!tabs.length) return;
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var row = tabs[0].parentElement, section = row.closest('section'), slide = null, at = -1, turn = 0, stop = null;
    function pick(i, focus) {
      if (i === at) return;
      var from = at, mine = ++turn; at = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus({ preventScroll: true });
      if (slide) slide();
      if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: moves() ? 'smooth' : 'auto' });
      if (from < 0 || !moves()) { swap(i); return; }
      ready(themed(panels[i]), 500).then(function () { if (mine === turn) morph(i); });
    }
    function swap(i) { panels.forEach(function (p, k) { p.hidden = k !== i; }); }
    /* The old module's heading, screen and list turn into the new one's: each part travels
       from the old place to the new, the screen's frame grows or shrinks, and the page
       below glides instead of jumping. */
    function morph(i) {
      if (stop) stop();
      var from = panels.filter(function (p) { return !p.hidden; })[0], to = panels[i];
      if (!from || from === to) { swap(i); return; }
      var parts = ['h3', '.say', '.shot', 'ul'], box = from.parentElement, runs = [];
      function rects(p) { return parts.map(function (q) { return p.querySelector(q).getBoundingClientRect(); }); }
      var a = rects(from), h0 = section.getBoundingClientRect().height;
      box.classList.add('morph'); from.classList.add('leaves'); from.inert = true; to.hidden = false;
      var b = rects(to), d = h0 - section.getBoundingClientRect().height;
      function run(el, frames, ms, delay, ease) { runs.push(el.animate(frames, { duration: ms, delay: delay || 0, easing: ease || EASE, fill: 'both' })); }
      parts.forEach(function (q, k) {
        var o = from.querySelector(q), n = to.querySelector(q), dy = a[k].top - b[k].top;
        if (q === '.shot') {
          var grow = b[k].height - a[k].height, round = getComputedStyle(n).borderRadius;
          var whole = 'inset(-1px -1px -1px -1px round ' + round + ')';
          var cut = 'inset(-1px -1px ' + (Math.abs(grow) - 1) + 'px -1px round ' + round + ')';
          run(o, [{ transform: 'none', clipPath: whole }, { transform: 'translateY(' + -dy + 'px)', clipPath: grow < 0 ? cut : whole }], 420);
          run(n, [{ transform: 'translateY(' + dy + 'px)', clipPath: grow > 0 ? cut : whole }, { transform: 'none', clipPath: whole }], 420);
          run(themed(n), [{ opacity: 0 }, { opacity: 1 }], 320, 0, 'ease-in-out');
        } else {
          run(o, [{ opacity: 1 }, { opacity: 0 }], 130, 0, 'ease-out');
          run(n, [{ opacity: 0, transform: 'translateY(' + (q === 'ul' ? dy : 12) + 'px)' }, { opacity: 1, transform: 'none' }], 360, 70);
        }
      });
      if (d) for (var el = section.nextElementSibling; el; el = el.nextElementSibling) run(el, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], 420);
      var foot = document.querySelector('footer');
      if (d && foot) run(foot, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], 420);
      stop = function () {
        stop = null; runs.forEach(function (r) { r.cancel(); });
        box.classList.remove('morph'); from.classList.remove('leaves'); from.inert = false; swap(i);
      };
      var done = stop;
      Promise.all(runs.map(function (r) { return r.finished; })).then(function () { if (stop === done) stop(); }, function () {});
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      /* the screen starts loading as soon as the pointer or finger reaches its name */
      ['pointerenter', 'pointerdown', 'focus'].forEach(function (n) { t.addEventListener(n, function () { ready(themed(panels[i]), 0); }); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
    slide = pill(row, 'aria-selected');
  })();

  /* ── Guides: the language switch ───────────────────────────────────────*/
  (function () {
    var row = document.querySelector('.g-lang');
    if (!row) return;
    var slide = pill(row, 'aria-pressed');
    row.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      slide();
      if (moves()) [].forEach.call(document.querySelectorAll('[data-hi]'), function (p) {
        p.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
      });
    });
  })();

  /* ── No internet: work waits on the tablet, then goes out ──────────────*/
  (function () {
    var cut = document.getElementById('cutNet'), log = document.getElementById('netLog'), note = document.getElementById('netNote');
    var link = document.getElementById('netLink'), office = document.getElementById('netOffice');
    if (!cut || !log || !link || !office || !note) return;
    var SHEETS = 3500, online = true, sending = false, running = false, round = 0;
    var there = office.querySelectorAll('.task');
    var jobs = [].map.call(log.querySelectorAll('.task'), function (li, i) { return { li: li, at: li.dataset.at, name: li.querySelector('b').textContent, far: there[i], state: 'next' }; });
    var here = log.querySelector('.net'), desk = office.querySelector('.net');
    function chip(el, kind, text) { el.className = 'st ' + kind + (el.classList.contains('net') ? ' net' : '') + (el.classList.contains('rolls') ? ' rolls' : ''); roll(el, text); }
    function row(li, kind, text, sheets, time) {
      chip(li.querySelector('.st'), kind, text); li.querySelector('.q').textContent = sheets;
      if (time !== undefined) li.querySelector('time').textContent = time;
    }
    function count(n) { return n.toLocaleString('en-IN'); }
    /* every wait belongs to one round: starting over makes the old ones do nothing */
    function wait(ms, fn) { var r = round; setTimeout(function () { if (r === round) fn(); }, ms); }
    function has(state) { return jobs.filter(function (j) { return j.state === state; }); }

    /* the tablet: one process after the other, with or without internet */
    function work() {
      var j = has('next')[0];
      if (!j) { running = false; tell(); return; }
      running = true; j.state = 'run'; tell();
      var bar = j.li.querySelector('.bar'), took = 2400, t0 = performance.now(), r = round;
      row(j.li, 'run', 'Running', '0 of ' + count(SHEETS) + ' sheets', '');
      if (moves()) bar.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'none', opacity: 1, offset: .92 }, { transform: 'none', opacity: 0 }], { duration: took + 300 });
      (function tick() {
        if (r !== round) return;
        var part = Math.min(1, (performance.now() - t0) / took);
        j.li.querySelector('.q').textContent = count(Math.round(SHEETS * part / 50) * 50) + ' of ' + count(SHEETS) + ' sheets';
        if (part < 1) { setTimeout(tick, 80); return; }
        row(j.li, '', 'Submitted', count(SHEETS) + ' sheets', j.at);
        wait(750, function () { j.state = 'wait'; chip(j.li.querySelector('.st'), 'wait', 'Waiting'); tell(); send(); wait(650, work); });
      })();
    }

    /* the link: the oldest waiting work first, the next one only when that one has arrived */
    function send() {
      var j = has('wait')[0];
      if (!online || sending) return;
      if (!j) { if (!running) chip(desk, '', 'Up to date'); tell(); return; }
      sending = true; j.state = 'send'; tell();
      chip(j.li.querySelector('.st'), 'send', 'Sending..'); chip(desk, 'send', 'Receiving..');
      if (moves()) {
        var down = link.offsetHeight > link.offsetWidth, far = (down ? link.offsetHeight : link.offsetWidth) - 18, ax = 'translate' + (down ? 'Y' : 'X');
        j.trip = link.querySelector('.pk').animate([{ transform: ax + '(0)', opacity: 1 }, { transform: ax + '(' + far + 'px)', opacity: 1 }], { duration: 650, iterations: 2, easing: 'cubic-bezier(.4,0,.3,1)' });
      }
      wait(1300, function () {
        sending = false;
        if (!online) { j.state = 'wait'; chip(j.li.querySelector('.st'), 'wait', 'Waiting'); tell(); return; }   /* cut on the way: it is sent again */
        j.state = 'sent';
        chip(j.li.querySelector('.st'), '', 'Sent'); row(j.far, '', 'Complete', count(SHEETS) + ' sheets', j.at);
        wait(550, send);
      });
    }

    function tell() {
      var run = has('run')[0], held = has('wait').length, going = has('send')[0], text;
      if (going && online) text = 'Sending ' + going.name.toLowerCase() + (held ? '. One more is waiting its turn.' : '.');
      else if (!online && run) text = run.name + ' is running, with no internet.';
      else if (!online && !run && !has('next').length) text = held + ' waiting on the tablet. Now bring it back.';
      else if (online && !held && !run && !has('next').length) text = 'Nothing lost, nothing typed twice.';
      else return;
      if (note.textContent !== text) note.textContent = text;
    }

    cut.addEventListener('click', function () {
      if (online) {
        /* all sent: start over with the two processes still to do */
        if (!has('next').length && !has('wait').length && !has('run').length && !has('send').length) {
          round++; running = sending = false;
          jobs.forEach(function (j) { j.state = 'next'; row(j.li, 'idle', 'Next', count(SHEETS) + ' sheets to do', ''); row(j.far, 'idle', 'Scheduled', count(SHEETS) + ' sheets to do', ''); });
        }
        online = false; link.classList.remove('joining'); link.classList.add('cut');
        has('send').forEach(function (j) { if (j.trip) j.trip.cancel(); });
        chip(here, 'wait', 'Offline'); chip(desk, 'wait', 'No signal'); roll(cut, 'Bring it back');
        note.textContent = 'The internet is gone.';
        if (!running) { running = true; wait(900, work); }
        return;
      }
      /* back: still offline for a moment, then connected, then the waiting work goes out */
      cut.disabled = true; link.classList.add('joining'); chip(here, 'wait', 'Connecting..'); note.textContent = 'Connecting again..';
      wait(1100, function () {
        online = true; cut.disabled = false; link.classList.remove('joining', 'cut');
        chip(here, '', 'Online'); chip(desk, '', 'Online'); roll(cut, 'Cut the internet'); note.textContent = 'Connected.';
        wait(500, send);
      });
    });
  })();

  /* ── "On this page" on the legal pages: marks the section being read ───*/
  (function () {
    var toc = document.querySelector('.toc');
    if (!toc || !('IntersectionObserver' in window)) return;
    var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var queued = false;
    function mark() {
      queued = false;
      var line = window.innerHeight * 0.3, on = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= line) on = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) on = heads.length - 1;
      links.forEach(function (a, i) { a.classList.toggle('active', i === on); });
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  })();
})();
