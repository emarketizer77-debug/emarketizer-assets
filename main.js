/* eMarketizer — main.js
   Pure vanilla JS. No dependencies. Works standalone + as Framer Custom Code.
*/

(function () {
  'use strict';

  /* =========================================================
     1. NAV — sticky scroll + mobile hamburger
  ========================================================= */
  function initNav() {
    var nav = document.querySelector('.nav');
    var hamburger = document.getElementById('hamburger');
    var navLinks = document.getElementById('nav-menu');
    if (!nav) return;

    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 80);
    }, { passive: true });

    if (hamburger && navLinks) {
      hamburger.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', open);
      });
      // Close on link click
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          navLinks.classList.remove('open');
          hamburger.classList.remove('open');
        });
      });
      // Close on outside click
      document.addEventListener('click', function (e) {
        if (!nav.contains(e.target)) {
          navLinks.classList.remove('open');
          hamburger.classList.remove('open');
        }
      });
    }
  }

  /* =========================================================
     2. SCROLL FADE-UP — IntersectionObserver
  ========================================================= */
  function initScrollAnimations() {
    var els = document.querySelectorAll('.fade-up');
    if (!els.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    els.forEach(function (el, i) {
      // Stagger cards inside a grid
      var parent = el.parentElement;
      if (parent && (parent.classList.contains('pain-grid') ||
                     parent.classList.contains('services-grid') ||
                     parent.classList.contains('testi-grid') ||
                     parent.classList.contains('values-grid') ||
                     parent.classList.contains('reasons-grid') ||
                     parent.classList.contains('roles-grid'))) {
        var idx = Array.from(parent.children).indexOf(el);
        el.style.transitionDelay = (idx * 0.07) + 's';
      }
      observer.observe(el);
    });
  }

  /* =========================================================
     3. COUNTER ANIMATION — count up from 0 to target
  ========================================================= */
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function countUp(el) {
    var target = parseInt(el.dataset.target, 10);
    var suffix = el.dataset.suffix || '';
    var duration = 1800;
    var startTime = null;

    function tick(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var value = Math.floor(easeOutQuart(progress) * target);
      el.textContent = value + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  function initCounters() {
    var nums = document.querySelectorAll('.stat-num[data-target]');
    if (!nums.length) return;

    var triggered = false;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !triggered) {
          triggered = true;
          nums.forEach(function (n) { countUp(n); });
        }
      });
    }, { threshold: 0.3 });

    var statsRow = document.querySelector('.stats-row');
    if (statsRow) observer.observe(statsRow);
  }

  /* =========================================================
     4. CASE STUDIES FILTER
  ========================================================= */
  function initFilter() {
    var btns = document.querySelectorAll('.filter-btn');
    if (!btns.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.dataset.filter;
        btns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.case-card').forEach(function (card) {
          var show = cat === 'All' || card.dataset.category === cat;
          card.style.display = show ? 'block' : 'none';
        });
      });
    });
  }

  /* =========================================================
     5. CONTACT FORM — 3-step with validation
  ========================================================= */
  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var currentStep = 1;
    var totalSteps = 3;
    var formData = {};

    function showStep(step) {
      for (var i = 1; i <= totalSteps; i++) {
        var el = document.getElementById('form-step-' + i);
        if (el) el.classList.toggle('hidden', i !== step);
      }
      var ind = document.getElementById('step-ind');
      if (ind) ind.textContent = 'Step ' + step + ' of ' + totalSteps;
      updateProgress(step);
      currentStep = step;
    }

    function updateProgress(step) {
      document.querySelectorAll('.prog-step').forEach(function (el, i) {
        el.classList.toggle('active', i < step);
      });
    }

    function validateStep(stepNum) {
      var step = document.getElementById('form-step-' + stepNum);
      if (!step) return true;
      var required = step.querySelectorAll('[required]');
      var valid = true;
      required.forEach(function (field) {
        var empty = !field.value.trim();
        field.classList.toggle('err', empty);
        if (empty) valid = false;
      });
      return valid;
    }

    function collectData(stepNum) {
      var step = document.getElementById('form-step-' + stepNum);
      if (!step) return;
      step.querySelectorAll('input, select, textarea').forEach(function (f) {
        if (f.name) formData[f.name] = f.value;
      });
    }

    // Radio button styling
    document.querySelectorAll('.radio-label').forEach(function (label) {
      var input = label.querySelector('input[type="radio"]');
      if (!input) return;
      input.addEventListener('change', function () {
        var group = document.querySelectorAll('.radio-label[data-group="' + input.name + '"]');
        group.forEach(function (l) { l.classList.remove('selected'); });
        label.classList.add('selected');
      });
      label.dataset.group = input.name;
    });

    // Next / back buttons
    var nextBtns = document.querySelectorAll('[data-next]');
    var backBtns = document.querySelectorAll('[data-back]');

    nextBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!validateStep(currentStep)) return;
        collectData(currentStep);
        showStep(currentStep + 1);
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    backBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        showStep(currentStep - 1);
      });
    });

    // Submit
    var submitBtn = document.getElementById('form-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        if (!validateStep(currentStep)) return;
        collectData(currentStep);
        // Hide form steps, show success
        for (var i = 1; i <= totalSteps; i++) {
          var el = document.getElementById('form-step-' + i);
          if (el) el.classList.add('hidden');
        }
        document.querySelector('.progress-bar').style.display = 'none';
        document.getElementById('step-ind').style.display = 'none';
        var success = document.getElementById('form-success');
        if (success) success.classList.remove('hidden');
        console.log('Form data:', formData); // Replace with fetch/Formspree
      });
    }

    showStep(1);
  }

  /* =========================================================
     6. INIT ON DOM READY
  ========================================================= */
  function init() {
    initNav();
    initScrollAnimations();
    initCounters();
    initFilter();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
