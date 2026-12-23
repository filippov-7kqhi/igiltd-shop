/* IGI Ltd – mobile menu, smooth scroll and legal dialogs (vanilla JS) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  function menuIsOpen() {
    return toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menuIsOpen());
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuIsOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && menuIsOpen()) setMenu(false);
    });
  }

  /* ---------- Smooth scroll for in-page links ---------- */
  var links = document.querySelectorAll('a[href^="#"]');
  Array.prototype.forEach.call(links, function (link) {
    link.addEventListener('click', function (event) {
      var hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      setMenu(false);

      target.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });

      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      try {
        target.focus({ preventScroll: true });
      } catch (e) {
        target.focus();
      }

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
    });
  });

  /* ---------- Legal dialogs (Esc closes natively) ---------- */
  var lastTrigger = null;

  var openers = document.querySelectorAll('[data-open-dialog]');
  Array.prototype.forEach.call(openers, function (button) {
    button.addEventListener('click', function () {
      var dialog = document.getElementById(button.getAttribute('data-open-dialog'));
      if (!dialog) return;
      lastTrigger = button;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      var body = dialog.querySelector('.legal-body');
      if (body) body.scrollTop = 0;
    });
  });

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      if (lastTrigger) lastTrigger.focus();
    }
  }

  var dialogs = document.querySelectorAll('dialog');
  Array.prototype.forEach.call(dialogs, function (dialog) {
    var closers = dialog.querySelectorAll('[data-close-dialog]');
    Array.prototype.forEach.call(closers, function (button) {
      button.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });

    // Clicking the backdrop (outside the dialog content) closes it
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });

    dialog.addEventListener('close', function () {
      if (lastTrigger) lastTrigger.focus();
    });
  });

  /* ---------- Current year in footer ---------- */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });
})();
