/* BachatPulse — Interactive Coupons, Filters & Cookie Consent */
(function () {
  'use strict';
  const STORAGE_KEY = 'bachatpulse_cookie_consent';

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  const header = document.querySelector('.site-header');
  if (header) {
    const sync = function () { header.classList.toggle('is-scrolled', window.scrollY > 18); };
    window.addEventListener('scroll', sync, { passive: true });
    sync();
  }

  /* Affiliate Popover */
  document.querySelectorAll('.affiliate-wrap').forEach(function (wrap) {
    const trigger = wrap.querySelector('.affiliate-trigger');
    if (!trigger) return;
    const setOpen = function (state) {
      trigger.setAttribute('aria-expanded', state ? 'true' : 'false');
      wrap.classList.toggle('is-open', state);
    };
    wrap.addEventListener('pointerenter', function () { wrap.classList.remove('is-dismissed'); trigger.setAttribute('aria-expanded', 'true'); });
    wrap.addEventListener('pointerleave', function () { wrap.classList.remove('is-dismissed'); if (!wrap.matches(':focus-within')) setOpen(false); });
    wrap.addEventListener('focusin', function () { wrap.classList.remove('is-dismissed'); trigger.setAttribute('aria-expanded', 'true'); });
    wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) { wrap.classList.remove('is-dismissed'); setOpen(false); } });
    trigger.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); wrap.classList.remove('is-dismissed'); setOpen(!wrap.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { wrap.classList.add('is-dismissed'); setOpen(false); } });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) setOpen(false); });
  });

  /* Mobile Drawer */
  const menuBtn = document.querySelector('[data-drawer-open]');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeBtn = document.querySelector('[data-drawer-close]');
  if (menuBtn && drawer && backdrop) {
    const open = function () { drawer.classList.add('is-open'); backdrop.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; };
    const close = function () { drawer.classList.remove('is-open'); backdrop.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    menuBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) close(); });
  }

  /* Toast Helper */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('bp-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bp-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  /* Coupon Reveal & Copy */
  document.querySelectorAll('[data-coupon-card]').forEach(function (card) {
    const btn = card.querySelector('.coupon-copy-btn');
    const codeEl = card.querySelector('.coupon-code-text');
    const realCode = card.getAttribute('data-code') || '';
    if (!btn || !codeEl || !realCode) return;

    btn.addEventListener('click', function () {
      const revealed = codeEl.getAttribute('data-revealed') === 'true';
      if (!revealed) {
        codeEl.textContent = realCode;
        codeEl.classList.remove('is-masked');
        codeEl.setAttribute('data-revealed', 'true');
        btn.textContent = 'Copy Code';
        showToast('Promo code revealed: ' + realCode);
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(realCode).then(function () {
          btn.textContent = 'Copied!';
          showToast('Copied ' + realCode + ' to clipboard');
          setTimeout(function () { btn.textContent = 'Copy Code'; }, 1800);
        }).catch(function () {
          showToast('Code ready: ' + realCode);
        });
      } else {
        showToast('Code ready: ' + realCode);
      }
    });
  });

  /* Hero Search -> Deals Page */
  const heroForm = document.getElementById('hero-search-form');
  if (heroForm) {
    heroForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('hero-search-input');
      const q = input ? input.value.trim() : '';
      window.location.href = q ? 'deals.html?q=' + encodeURIComponent(q) : 'deals.html';
    });
  }

  /* Deals / Blogs Category Filter + Search */
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const items = Array.from(document.querySelectorAll('[data-category]'));
  const searchInput = document.getElementById('deals-search');
  const countEl = document.querySelector('[data-filter-count]');
  if (filterBtns.length && items.length) {
    let activeCat = 'all';
    const apply = function () {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visible = 0;
      items.forEach(function (item) {
        const catOk = activeCat === 'all' || item.getAttribute('data-category') === activeCat;
        const textOk = !q || item.textContent.toLowerCase().includes(q);
        item.hidden = !(catOk && textOk);
        if (catOk && textOk) visible += 1;
      });
      filterBtns.forEach(function (b) {
        const isOn = b.getAttribute('data-filter') === activeCat;
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      });
      if (countEl) {
        const noun = items[0].hasAttribute('data-coupon-card') ? 'offer' : 'article';
        countEl.textContent = 'Showing ' + visible + ' ' + noun + (visible === 1 ? '' : 's');
      }
    };
    const params = new URLSearchParams(window.location.search);
    if (params.get('category')) activeCat = params.get('category');
    if (params.get('q') && searchInput) searchInput.value = params.get('q');
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () { activeCat = b.getAttribute('data-filter'); apply(); });
    });
    if (searchInput) searchInput.addEventListener('input', apply);
    apply();
  }

  /* FAQ Expand / Collapse All */
  const faqBtn = document.querySelector('[data-faq-toggle-all]');
  if (faqBtn) {
    const details = Array.from(document.querySelectorAll('.faq-item'));
    const sync = function () {
      const allOpen = details.length > 0 && details.every(function (d) { return d.open; });
      faqBtn.textContent = allOpen ? 'Collapse All Answers' : 'Expand All Answers';
      faqBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
    };
    faqBtn.addEventListener('click', function () {
      const openAll = details.some(function (d) { return !d.open; });
      details.forEach(function (d) { d.open = openAll; });
      sync();
    });
    details.forEach(function (d) { d.addEventListener('toggle', sync); });
    sync();
  }

  /* Contact Form */
  const form = document.getElementById('contact-form');
  if (form) {
    const status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (form.querySelector('[name="name"]') || {}).value || '';
      const email = (form.querySelector('[name="email"]') || {}).value || '';
      const msg = (form.querySelector('[name="message"]') || {}).value || '';
      if (!name.trim() || !email.includes('@') || !msg.trim()) {
        status.hidden = false; status.className = 'form-status is-error';
        status.textContent = 'Please complete your name, a valid email address, and your message.';
        return;
      }
      status.hidden = false; status.className = 'form-status is-success';
      status.textContent = 'Thank you, ' + name.trim() + '. Your message has been noted for preview on this page.';
      form.reset();
    });
  }

  /* Cookie Consent Popup */
  const popup = document.createElement('div');
  popup.id = 'cookie-popup';
  popup.className = 'cookie-popup';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', 'Cookie consent preferences');
  popup.innerHTML =
    '<div class="cookie-popup-inner">' +
      '<div class="cookie-popup-copy">' +
        '<div class="cookie-popup-title">Your cookie preferences</div>' +
        '<p>BachatPulse uses essential browser storage to remember your settings and keep offer browsing smooth. Read our <a href="cookies-policy.html">Cookies Policy</a> for details.</p>' +
      '</div>' +
      '<div class="cookie-popup-actions">' +
        '<button type="button" class="btn btn-ghost-dark btn-sm" data-cookie-choice="essential">Essential Only</button>' +
        '<button type="button" class="btn btn-amber btn-sm" data-cookie-choice="accepted">Accept All</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(popup);
  popup.querySelectorAll('[data-cookie-choice]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.setItem(STORAGE_KEY, b.getAttribute('data-cookie-choice')); } catch (err) {}
      popup.classList.remove('is-visible');
    });
  });
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (err) {}
  if (!saved) popup.classList.add('is-visible');
  document.querySelectorAll('[data-open-cookies]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); popup.classList.add('is-visible'); });
  });
})();
