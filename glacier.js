/**
 * Tundra Tech — Theme Switcher, Navigation, Modals, Lightbox & Contact Forms
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  if (initArchiveRestriction()) {
    return;
  }

  initThemeScheme();
  initHeaderNavigation();
  initToolGlossary();
  initModals();
  initProjectLightbox();
  initContactForms();
});

/* Light / Dark Theme Toggle */
function initThemeScheme() {
  const toggleBtn = document.getElementById('scheme-toggle');
  const labelEl = document.getElementById('scheme-label');
  const root = document.documentElement;

  function applyScheme(scheme) {
    const resolved = scheme === 'dark' ? 'dark' : 'light';
    root.dataset.scheme = resolved;
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', resolved === 'dark' ? 'true' : 'false');
    }
    if (labelEl) {
      labelEl.textContent = resolved === 'dark' ? 'Light' : 'Dark';
    }
  }

  let initial = 'light';
  try {
    const saved = window.localStorage.getItem('tt-scheme');
    if (saved === 'light' || saved === 'dark') {
      initial = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initial = 'dark';
    }
  } catch {
    initial = 'light';
  }

  applyScheme(initial);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = root.dataset.scheme === 'dark' ? 'light' : 'dark';
      applyScheme(next);
      try {
        window.localStorage.setItem('tt-scheme', next);
      } catch {
        // Ignore storage restrictions in private browsing modes
      }
    });
  }
}

/* Wayback Machine & Web Archiver Guard */
function initArchiveRestriction() {
  const host = (window.location.hostname || '').toLowerCase();
  const href = (window.location.href || '').toLowerCase();
  const path = (window.location.pathname || '').toLowerCase();

  const isArchiveHost =
    host.includes('archive.org') ||
    host.includes('wayback') ||
    href.includes('web.archive.org') ||
    path.includes('/web/20');

  const hasArchiveGlobals =
    typeof window.__wm !== 'undefined' ||
    typeof window.wayback !== 'undefined' ||
    typeof window.__ORIGINAL_URL__ !== 'undefined' ||
    typeof window.__wm_disclaimer !== 'undefined';

  const archiveUAPattern = /ia_archiver|archive\.org_bot|wayback|heritrix|specialarchiver|pagefreezer|archiveit|httrack/i;
  const isArchiveUA = archiveUAPattern.test(navigator.userAgent || '');

  if (!isArchiveHost && !hasArchiveGlobals && !isArchiveUA) {
    return false;
  }

  const overlay = document.createElement('div');
  overlay.className = 'archive-shield-overlay';

  const card = document.createElement('div');
  card.className = 'archive-shield-card';

  const title = document.createElement('h1');
  title.className = 'archive-shield-title';
  title.textContent = 'Web Archiving Not Permitted';

  const msg = document.createElement('p');
  msg.className = 'archive-shield-msg';
  msg.textContent = 'Please visit https://tundratech.org directly.';

  card.appendChild(title);
  card.appendChild(msg);
  overlay.appendChild(card);

  if (document.body) {
    document.body.replaceChildren(overlay);
  }
  return true;
}

/* Tool & Acronym Explainer Comment Box */
function initToolGlossary() {
  const chips = document.querySelectorAll('.js-tool-tip');
  const titleEl = document.getElementById('tool-comment-title');
  const descEl = document.getElementById('tool-comment-desc');
  const swatchEl = document.getElementById('tool-comment-swatch');

  if (!chips.length || !titleEl || !descEl) return;

  const allowedSwatches = {
    dev: 'swatch-dev',
    cloud: 'swatch-cloud',
    sec: 'swatch-sec'
  };

  function showTool(chip) {
    const term = chip.getAttribute('data-term') || '';
    const full = chip.getAttribute('data-full') || term;
    const desc = chip.getAttribute('data-desc') || '';
    const cat = chip.getAttribute('data-cat') || 'dev';

    chips.forEach((btn) => {
      const active = btn === chip;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    titleEl.textContent = full !== term ? `${term} — ${full}` : full;
    descEl.textContent = desc;

    if (swatchEl) {
      swatchEl.className = `tb-swatch ${allowedSwatches[cat] || 'swatch-dev'}`;
    }
  }

  chips.forEach((chip) => {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('mouseenter', () => showTool(chip));
    chip.addEventListener('focus', () => showTool(chip));
    chip.addEventListener('click', () => showTool(chip));
  });
}

/* Header & Mobile Navigation */
function initHeaderNavigation() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('mobile-toggle');
  const navList = document.getElementById('nav-list');

  function closeMenu() {
    if (!navList || !toggle) return;
    navList.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle && navList) {
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = navList.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navList.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (header && !header.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }
}

/* Accessible Modals */
let lastFocusedElement = null;

function openDialog(backdrop) {
  if (!backdrop) return;
  lastFocusedElement = document.activeElement;
  backdrop.hidden = false;
  document.body.classList.add('modal-open');

  const focusTarget = backdrop.querySelector('input:not([type="hidden"]):not(.hp-field), button, a');
  if (focusTarget) {
    focusTarget.focus();
  }
}

function closeDialog(backdrop) {
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;

  const anyOpen = document.querySelector('.modal-backdrop:not([hidden])');
  if (!anyOpen) {
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }
}

function initModals() {
  bindModal({
    backdrop: document.getElementById('modal-backdrop'),
    openSelectors: '.js-open-modal',
    closeSelectors: '#modal-close'
  });

  bindModal({
    backdrop: document.getElementById('privacy-backdrop'),
    openSelectors: '.js-open-privacy',
    closeSelectors: '#privacy-modal-close, .js-close-privacy'
  });

  bindModal({
    backdrop: document.getElementById('terms-backdrop'),
    openSelectors: '.js-open-terms',
    closeSelectors: '#terms-modal-close, .js-close-terms'
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((openBackdrop) => {
      closeDialog(openBackdrop);
    });
  });
}

function bindModal({ backdrop, openSelectors, closeSelectors }) {
  if (!backdrop) return;

  document.querySelectorAll(openSelectors).forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openDialog(backdrop);
    });
  });

  backdrop.querySelectorAll(closeSelectors).forEach((closeBtn) => {
    closeBtn.addEventListener('click', () => closeDialog(backdrop));
  });

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      closeDialog(backdrop);
    }
  });
}

/* Project Lightbox */
function isSafeRelativeAsset(path) {
  return typeof path === 'string' && /^assets\/[a-zA-Z0-9._-]+\.(png|jpg|jpeg|webp)$/i.test(path);
}

function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function initProjectLightbox() {
  const backdrop = document.getElementById('lightbox-backdrop');
  const closeBtn = document.getElementById('lightbox-close');
  const triggers = document.querySelectorAll('.js-lightbox-trigger');

  if (!backdrop || !triggers.length) return;

  const titleEl = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const imgEl = document.getElementById('lightbox-img');
  const liveLinkEl = document.getElementById('lightbox-live-link');

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();

      const title = trigger.getAttribute('data-title') || 'Project';
      const desc = trigger.getAttribute('data-desc') || '';
      const imgPath = trigger.getAttribute('data-img') || '';
      const liveUrl = trigger.getAttribute('data-url') || '';

      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;

      if (imgEl && isSafeRelativeAsset(imgPath)) {
        imgEl.setAttribute('src', imgPath);
        imgEl.setAttribute('alt', `${title} website preview`);
      }

      if (liveLinkEl) {
        if (isSafeHttpUrl(liveUrl)) {
          liveLinkEl.setAttribute('href', liveUrl);
          liveLinkEl.hidden = false;
        } else {
          liveLinkEl.setAttribute('href', '#');
          liveLinkEl.hidden = true;
        }
      }

      openDialog(backdrop);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeDialog(backdrop));
  }

  backdrop.querySelectorAll('.js-close-lightbox').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeDialog(backdrop);
      const contactBackdrop = document.getElementById('modal-backdrop');
      if (contactBackdrop && !contactBackdrop.hidden) {
        const firstInput = contactBackdrop.querySelector('input:not([type="hidden"]):not(.hp-field)');
        if (firstInput) firstInput.focus();
      }
    });
  });

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      closeDialog(backdrop);
    }
  });
}

/* Contact Forms (Web3Forms) */
function initContactForms() {
  // Public Web3Forms form routing identifier
  const WEB3FORMS_ACCESS_KEY = '37764cb8-b6cf-4cc2-9423-c4b1eaf41b07';
  const RATE_LIMIT_MS = 8000;
  let lastSubmitTime = 0;

  setupForm({
    formId: 'hero-contact-form',
    submitBtnId: 'hero-submit-btn',
    statusId: 'hero-form-status',
    honeypotId: 'hero-honeypot',
    sourceLabel: 'Tundra Tech Website',
    collectFields: () => ({
      name: (document.getElementById('hero-form-name')?.value || '').trim(),
      email: (document.getElementById('hero-form-email')?.value || '').trim(),
      website: (document.getElementById('hero-form-website')?.value || '').trim(),
      phone: (document.getElementById('hero-form-phone')?.value || '').trim(),
      message: (document.getElementById('hero-form-message')?.value || '').trim()
    })
  });

  setupForm({
    formId: 'modal-form',
    submitBtnId: 'modal-submit-btn',
    statusId: 'modal-form-status',
    honeypotId: 'modal-honeypot',
    sourceLabel: 'Tundra Tech Contact Modal',
    closeModalOnSuccess: document.getElementById('modal-backdrop'),
    collectFields: () => ({
      name: (document.getElementById('form-name')?.value || '').trim(),
      email: (document.getElementById('form-email')?.value || '').trim(),
      website: (document.getElementById('form-website')?.value || '').trim(),
      message: (document.getElementById('form-message')?.value || '').trim()
    })
  });

  function setStatus(statusEl, type, text) {
    if (!statusEl) return;
    statusEl.className = 'form-status';
    if (type) {
      statusEl.classList.add(type === 'success' ? 'is-success' : 'is-error');
    }
    statusEl.textContent = text;
  }

  function setupForm({
    formId,
    submitBtnId,
    statusId,
    honeypotId,
    sourceLabel,
    closeModalOnSuccess,
    collectFields
  }) {
    const form = document.getElementById(formId);
    const submitBtn = document.getElementById(submitBtnId);
    const statusEl = document.getElementById(statusId);

    if (!form || !submitBtn) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      setStatus(statusEl, '', '');

      const honeypotVal = document.getElementById(honeypotId)?.value || '';
      if (honeypotVal.length > 0) {
        form.reset();
        setStatus(statusEl, 'success', 'Message received. We will reply within one business day.');
        return;
      }

      const fields = collectFields();
      if (!fields.name || !fields.email || !fields.message) {
        setStatus(statusEl, 'error', 'Please fill out your name, email, and message.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
        setStatus(statusEl, 'error', 'Please enter a valid email address.');
        return;
      }

      const now = Date.now();
      if (now - lastSubmitTime < RATE_LIMIT_MS) {
        setStatus(statusEl, 'error', 'Please wait a few seconds before sending another message.');
        return;
      }
      lastSubmitTime = now;

      const defaultLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `New Inquiry from ${fields.name}`,
            from_name: sourceLabel,
            ...fields
          })
        });

        if (!response.ok) {
          throw new Error('Request failed');
        }

        const data = await response.json();
        if (!data || data.success !== true) {
          throw new Error('Rejected');
        }

        form.reset();
        setStatus(statusEl, 'success', 'Message sent. We will reply within one business day.');

        if (closeModalOnSuccess) {
          window.setTimeout(() => {
            closeDialog(closeModalOnSuccess);
            setStatus(statusEl, '', '');
          }, 1800);
        }
      } catch {
        setStatus(statusEl, 'error', 'Could not send right now. Please try again in a moment.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultLabel;
      }
    });
  }
}
