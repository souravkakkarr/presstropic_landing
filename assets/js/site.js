/* Presstropic website: shared behaviour for every page.
   Theme, menus, reveal-on-scroll, smooth in-page links, the ERP's module
   list, the offline example, the FAQ, the legal pages' index and the form. */

(function () {
  'use strict';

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
    menuBtn.innerHTML = open
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }
  if (menuBtn) {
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
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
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
        if (btn) { btn.disabled = false; btn.textContent = original; }
      });
    });
  })();

  /* ── ERP modules: pick one from the list, see its screen ───────────────
     Without the script every module is simply shown one under the other. */
  (function () {
    var tabs = [].slice.call(document.querySelectorAll('.mod-tabs [role="tab"]'));
    if (!tabs.length) return;
    function pick(i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = k !== i;
      });
      if (focus) tabs[i].focus();
      var row = tabs[i].parentElement;
      if (row.scrollWidth > row.clientWidth) row.scrollLeft = tabs[i].offsetLeft - row.offsetLeft - 20;
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  })();

  /* ── No internet: work waits on the tablet, then goes out ──────────────*/
  (function () {
    var cut = document.getElementById('cutNet'), log = document.getElementById('netLog');
    if (!cut || !log) return;
    cut.addEventListener('click', function () {
      var off = log.classList.toggle('off');
      cut.textContent = off ? 'Bring it back' : 'Cut the internet';
      log.querySelector('.net').textContent = off ? 'Offline' : 'Online';
      [].forEach.call(log.querySelectorAll('li .live'), function (s) { s.textContent = off ? 'Waiting' : 'Sent'; });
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
