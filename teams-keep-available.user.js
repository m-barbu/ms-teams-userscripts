// ==UserScript==
// @name         Teams Keep Available
// @namespace    local.teams.keepavailable
// @version      1.0.0
// @description  Keep your Teams status Available while Teams runs in the background.
// @match        https://teams.microsoft.com/*
// @match        https://teams.cloud.microsoft/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ===========================================================================
  //  SETTINGS: the only part you need to change
  // ===========================================================================

  // How often, in seconds, to show Teams some activity. Teams sets you to
  // Away after 5 minutes without any.
  const EVERY_SECONDS = 60;

  // false: Teams still knows when its window is hidden or behind others.
  // true:  Teams always thinks its window is in front and in use. Try this if
  //        false isn't enough. Teams may then hold back notifications, because
  //        it thinks you're already looking at it.
  const PRETEND_IN_FRONT = false;

  // true:  print a line in the console each time it nudges Teams.
  // false: print nothing.
  const LOG = false;

  // ===========================================================================
  //  HOW IT WORKS: nothing below needs changing
  // ===========================================================================

  function start() {
    if (PRETEND_IN_FRONT) {
      pretendVisible();
      pretendFocused();
    }
    setInterval(nudge, Math.max(10, EVERY_SECONDS) * 1000);
    say(`running, every ${EVERY_SECONDS} s`);
  }

  // --- 1. Activity -----------------------------------------------------------

  // A small mouse movement over the page, as if you'd touched the mouse.
  function nudge() {
    const page = document.body || document.documentElement;
    const where = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: Math.round(innerWidth / 2),
      clientY: Math.round(innerHeight / 2),
    };
    page.dispatchEvent(new PointerEvent('pointermove', where));
    page.dispatchEvent(new MouseEvent('mousemove', where));
    say('nudged at', new Date().toLocaleTimeString());
  }

  // --- 2. Window in front (only with PRETEND_IN_FRONT) -----------------------

  // Hidden or minimised windows report "hidden"; this always says "visible".
  function pretendVisible() {
    Object.defineProperty(Document.prototype, 'visibilityState', {
      configurable: true,
      get: () => 'visible',
    });
    Object.defineProperty(Document.prototype, 'hidden', {
      configurable: true,
      get: () => false,
    });
    swallow('visibilitychange', document);
  }

  // Says the window has focus, and hides the moment it loses it.
  function pretendFocused() {
    Document.prototype.hasFocus = function () {
      return true;
    };
    swallow('blur', window);
  }

  // Stops an event aimed at the window or page before Teams hears it. Events
  // aimed at parts of the page, like a text box losing focus, go through.
  function swallow(type, target) {
    window.addEventListener(type, (event) => {
      if (event.target === target) {
        event.stopImmediatePropagation();
      }
    }, true);
  }

  // --- 3. Console messages ---------------------------------------------------

  function say(...words) {
    if (!LOG) {
      return;
    }
    console.log('%c[available]', 'color:#2e6fb4;font-weight:bold', ...words);
  }

  start();
})();
