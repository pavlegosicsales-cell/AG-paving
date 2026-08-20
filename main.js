/* ==========================================================================
   A.G Paving - main.js
   Nav toggle, scroll reveals (Harmone-style word blur reveal), wizard form.
   No libraries.
   ========================================================================== */

// Paste the Apps Script URL here after running Skill 03 (Form Backend Setup)
const ENDPOINT = '';

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     Header: entrance + scrolled state
     --------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    requestAnimationFrame(function () { header.classList.add('is-in'); });

    const onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------
     Mobile nav
     --------------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (navToggle && mobileMenu) {
    var scrollLock = 0;

    const setMenu = function (open) {
      mobileMenu.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (header) header.classList.toggle('menu-open', open);

      // Lock the page behind the overlay without losing scroll position (iOS safe)
      if (open) {
        scrollLock = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = (-scrollLock) + 'px';
        document.body.style.width = '100%';
      } else if (document.body.style.position === 'fixed') {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollLock);
      }
    };

    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------
     Word-by-word blur reveal (the Harmone headline effect)
     Splits headings into spans, staggers them in on scroll.
     --------------------------------------------------------------- */
  document.querySelectorAll('.reveal-word').forEach(function (el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, i) {
      const span = document.createElement('span');
      span.textContent = word;
      span.style.transitionDelay = (i * 0.045) + 's';
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------------------------------------------------------------
     Scroll reveals
     --------------------------------------------------------------- */
  const revealTargets = document.querySelectorAll('.reveal, .reveal-word, .reveal-card, .reveal-zoom');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealTargets.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------------
     Wizard form
     --------------------------------------------------------------- */
  const form = document.getElementById('quoteForm');
  if (!form) return;

  const steps = Array.prototype.slice.call(form.querySelectorAll('.wizard-step'));
  const dots = Array.prototype.slice.call(document.querySelectorAll('.wizard-progress i'));
  const statusEl = document.getElementById('formStatus');
  const successEl = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');
  const wizard = document.getElementById('wizard');

  const answers = {};
  let current = 0;

  function showStep(index) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach(function (step, i) {
      step.classList.toggle('is-active', i === current);
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-done', i <= current);
    });

    // Keep the top of the form in view when stepping through
    if (wizard && current > 0) {
      const top = wizard.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  // Choice buttons: record the answer, then auto-advance
  form.querySelectorAll('.choice').forEach(function (button) {
    button.addEventListener('click', function () {
      const field = button.getAttribute('data-field');
      const value = button.getAttribute('data-value');
      answers[field] = value;

      const group = button.closest('.choices');
      group.querySelectorAll('.choice').forEach(function (sibling) {
        sibling.classList.toggle('is-selected', sibling === button);
      });

      window.setTimeout(function () { showStep(current + 1); }, 180);
    });
  });

  // Back buttons
  form.querySelectorAll('[data-back]').forEach(function (button) {
    button.addEventListener('click', function () { showStep(current - 1); });
  });

  function setStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle('error', Boolean(isError));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('fName');
    const phone = document.getElementById('fPhone');
    const email = document.getElementById('fEmail');
    const location = document.getElementById('fLocation');
    const message = document.getElementById('fMessage');

    if (!name.value.trim() || !phone.value.trim() || !email.value.trim() || !location.value.trim()) {
      setStatus('Please fill in your name, phone, email and postcode.', true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setStatus('That email address does not look right.', true);
      email.focus();
      return;
    }

    const payload = {
      service: answers.service || '',
      property: answers.property || '',
      timing: answers.timing || '',
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: email.value.trim(),
      location: location.value.trim(),
      message: message.value.trim(),
      submittedAt: new Date().toISOString()
    };

    submitBtn.setAttribute('disabled', 'disabled');
    setStatus('Sending your enquiry...', false);

    if (!ENDPOINT) {
      // No backend wired up yet - Skill 03 fills in ENDPOINT above.
      console.warn('ENDPOINT is empty. Run Skill 03 (Form Backend Setup) and paste the Apps Script URL into main.js.');
      console.log('Enquiry payload:', payload);
      form.style.display = 'none';
      successEl.classList.add('is-visible');
      return;
    }

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        form.style.display = 'none';
        successEl.classList.add('is-visible');
      })
      .catch(function () {
        submitBtn.removeAttribute('disabled');
        setStatus('Something went wrong sending that. Please call 07931 831625 instead.', true);
      });
  });

  showStep(0);
})();
