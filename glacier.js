/**
 * Tundra Commons — Newsprint/Night Ink Toggle, Navigation & Policy Modals
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  if (initArchiveRestriction()) {
    return;
  }

  initThemeScheme();
  initHeaderNavigation();
  initModals();
});

/* Newsprint / Night Ink Theme Toggle */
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
      labelEl.textContent = resolved === 'dark' ? 'Newsprint' : 'Night Ink';
    }
  }

  let initial = 'light';
  try {
    const saved = window.localStorage.getItem('tc-scheme');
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
        window.localStorage.setItem('tc-scheme', next);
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
  msg.textContent = 'Please visit Tundra Commons directly.';

  card.appendChild(title);
  card.appendChild(msg);
  overlay.appendChild(card);

  if (document.body) {
    document.body.replaceChildren(overlay);
  }
  return true;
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

/* Accessible Policy Modals */
let lastFocusedElement = null;

function openDialog(backdrop) {
  if (!backdrop) return;
  lastFocusedElement = document.activeElement;
  backdrop.hidden = false;
  document.body.classList.add('modal-open');

  const focusTarget = backdrop.querySelector('button, a');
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
