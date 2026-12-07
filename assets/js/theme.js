/* ============================================================
   OM AGARM SPORTS — theme switch
   Two moods, one set of names. The visitor picks; the choice is kept in
   localStorage under "omag-theme" and survives a reload.
   Default per product: viewer + admin light, studio dark. A page sets
   <html data-default-theme="dark"> (or window.OMAG_DEFAULT_THEME) to opt out
   of the light default.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'omag-theme';
  var root = document.documentElement;

  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function fallback() {
    return root.getAttribute('data-default-theme') ||
      window.OMAG_DEFAULT_THEME ||
      'light';
  }

  function current() {
    var s = stored();
    return (s === 'light' || s === 'dark') ? s : fallback();
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('title', theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق');
      btn.textContent = theme === 'dark' ? '☀' : '☾';
    }
    try { window.dispatchEvent(new CustomEvent('omag:theme', { detail: { theme: theme } })); } catch (e) {}
  }

  function set(theme) {
    try { window.localStorage.setItem(KEY, theme); } catch (e) {}
    apply(theme);
  }

  function button() {
    var btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'تبديل الوضع الفاتح والغامق');
    var css = [
      'position:fixed', 'inset-block-end:16px', 'inset-inline-start:16px', 'z-index:9999',
      'width:38px', 'height:38px', 'border-radius:50%', 'cursor:pointer',
      'display:flex', 'align-items:center', 'justify-content:center',
      'font-size:16px', 'line-height:1',
      'background:var(--surface)', 'color:var(--ink)',
      'border:1px solid var(--line-strong)',
      'box-shadow:0 1px 3px rgba(0,0,0,.12)',
      'transition:background 120ms ease,color 120ms ease'
    ].join(';');
    btn.setAttribute('style', css);
    btn.addEventListener('click', function () {
      set(current() === 'dark' ? 'light' : 'dark');
    });
    document.body.appendChild(btn);
  }

  // apply as early as possible so the first paint is already in the right mood
  apply(current());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { button(); apply(current()); });
  } else {
    button(); apply(current());
  }

  window.OMAG = window.OMAG || {};
  window.OMAG.theme = {
    get: current,
    set: set,
    toggle: function () { set(current() === 'dark' ? 'light' : 'dark'); }
  };
})();
