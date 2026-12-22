// ==UserScript==
// @name         Teams Confirm Close
// @namespace    local.teams.confirmclose
// @version      1.0.0
// @description  Ask "Leave site?" before the Teams window closes, so you can hide it instead.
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

  // true:  ask only in the installed Teams app window.
  // false: also ask when Teams is open in a normal browser tab.
  const APP_WINDOW_ONLY = true;

  // ===========================================================================
  //  HOW IT WORKS: nothing below needs changing
  // ===========================================================================

  function start() {
    if (APP_WINDOW_ONLY && !inAppWindow()) {
      return;
    }
    askBeforeLeaving();
  }

  // --- 1. Where Teams is running ---------------------------------------------

  // Installed apps get their own window, without tabs or an address bar.
  function inAppWindow() {
    return !matchMedia('(display-mode: browser)').matches;
  }

  // --- 2. The question -------------------------------------------------------

  // The browser shows its own "Leave site?" dialog, and pages can't change
  // its text. It only appears once you've clicked or typed in Teams. Reloading
  // asks too, because the browser treats it like closing.
  function askBeforeLeaving() {
    window.addEventListener('beforeunload', (event) => {
      event.preventDefault();
      event.returnValue = '';
    });
  }

  start();
})();
