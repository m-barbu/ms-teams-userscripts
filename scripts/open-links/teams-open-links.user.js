// ==UserScript==
// @name         Teams Open Links
// @namespace    local.teams.openlinks
// @version      1.1.1
// @description  Open links from Teams in the browser you choose.
// @match        https://teams.microsoft.com/*
// @match        https://teams.cloud.microsoft/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ===========================================================================
  //  SETTINGS: the only part you need to change
  // ===========================================================================

  // Where links open.
  //   'default':   in your computer's default browser.
  //   'ask':       a popup asks you each time.
  //   'preferred': always in the PREFERRED browser below.
  const MODE = 'default';

  // The browser for the 'preferred' mode. Use a name from BROWSERS.
  const PREFERRED = 'Firefox';

  // The browsers the popup offers. Delete the ones you don't have. To add
  // one, see "Add another browser" in this script's README. Safari only
  // exists on a Mac, so it's left out on other computers.
  const BROWSERS = ['Safari', 'Google Chrome', 'Firefox', 'Microsoft Edge'];

  // Links to these sites always stay in Teams, such as meeting invites.
  const KEEP_IN_TEAMS = [
    'teams.microsoft.com',
    'teams.cloud.microsoft',
    'teams.live.com',
  ];

  // Links in the box where you write messages. Which click should this script
  // act on? MODE still decides where the link opens.
  //   'never': none. This script leaves those links alone.
  //   'key':   a click while you hold Cmd (Mac) or Ctrl (Windows and Linux).
  //   'click': a normal click.
  const MESSAGE_BOX = 'never';

  // Mac only: the name of the shortcut you made in the Shortcuts app.
  const SHORTCUT = 'Open Teams Link';

  // true: print a line in the console for each click on a link, and for each
  // window Teams opens (the main README shows how to open the console).
  const LOG = false;

  // ===========================================================================
  //  HOW IT WORKS: nothing below needs changing
  // ===========================================================================

  function start() {
    if (!settingsAreValid()) {
      return;
    }
    watchClicks();
    hookWindowOpen();
    muteLeaveQuestion();
    log(`running, mode is "${MODE}"`);
  }

  // --- 1. Checking the computer and the settings -----------------------------

  const ON_MAC = navigator.platform.startsWith('Mac');
  const ON_WINDOWS = navigator.platform.startsWith('Win');

  function availableBrowsers() {
    return BROWSERS.filter((browser) => ON_MAC || browser !== 'Safari');
  }

  function settingsAreValid() {
    if (!['default', 'ask', 'preferred'].includes(MODE)) {
      complain(`MODE can't be "${MODE}". Use 'default', 'ask' or 'preferred'.`);
      return false;
    }
    if (MODE === 'preferred' && !availableBrowsers().includes(PREFERRED)) {
      complain(`PREFERRED is "${PREFERRED}", which isn't in BROWSERS or doesn't exist on this computer.`);
      return false;
    }
    if (!['never', 'key', 'click'].includes(MESSAGE_BOX)) {
      complain(`MESSAGE_BOX can't be "${MESSAGE_BOX}". Use 'never', 'key' or 'click'.`);
      return false;
    }
    return true;
  }

  // --- 2. Which links to take over -------------------------------------------

  // Turns text into a web address, or null if it isn't one.
  function webAddress(text) {
    try {
      const url = new URL(text, location.href);
      return /^https?:$/.test(url.protocol) ? url : null;
    } catch {
      return null;
    }
  }

  function staysInTeams(url) {
    return KEEP_IN_TEAMS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    );
  }

  // The address of the link that was clicked, or null if it's not for us.
  function clickedAddress(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download')) {
      return null;
    }
    const url = webAddress(link.href);
    return url && !staysInTeams(url) ? url : null;
  }

  // Safe Links is Microsoft's check for dangerous websites. Teams opens its
  // checking page, which then goes on to the real address in "url".
  const MICROSOFT = /(^|\.)(office\.net|live\.net|static\.microsoft|teams\.microsoft\.com)$/;

  function isSafeLinksPage(url) {
    return (MICROSOFT.test(url.hostname) && url.pathname.includes('/safelinks/')) ||
      url.hostname.endsWith('.safelinks.protection.outlook.com');
  }

  // The website an address leads to: the real one if it's a checking page,
  // otherwise the address itself.
  function destination(url) {
    const inner = url.searchParams.get('url');
    const target = inner ? webAddress(inner) : null;
    if (target && (isSafeLinksPage(url) || isClickedLink(target))) {
      return target;
    }
    return url;
  }

  // --- 3. Noticing a click ---------------------------------------------------

  // The latest click: which link it was on, whether this script should leave
  // it alone, and whether its link was already opened.
  let click = { link: null, skip: false, done: false };

  // Teams opens some links itself and leaves the rest to the browser. The
  // first listener runs before Teams sees the click, the second one after. If
  // Teams didn't handle it by then, the browser would, so it's ours.
  function watchClicks() {
    window.addEventListener('click', (event) => {
      const link = clickedAddress(event);
      const skip = shouldSkip(event, link);
      click = { link, skip, done: false };
      if (link) {
        log(`click on a link to ${link.hostname}${skip ? ', left alone' : ''}`);
      }
    }, true);

    window.addEventListener('click', (event) => {
      const url = clickedAddress(event);
      if (!url || click.skip || event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      if (!click.done) {
        click.done = true;
        openLink(url, click.link || url);
      }
    });
  }

  // Holding a key while you click skips this script. Links you can edit are in
  // the message box, where the MESSAGE_BOX setting decides.
  function shouldSkip(event, link) {
    const { metaKey, ctrlKey, shiftKey, altKey } = event;
    const inMessageBox = link && event.target.isContentEditable;
    if (!inMessageBox || MESSAGE_BOX === 'click') {
      return metaKey || ctrlKey || shiftKey || altKey;
    }
    const openKeyHeld = ON_MAC ? metaKey : ctrlKey;
    return MESSAGE_BOX === 'never' || !openKeyHeld || shiftKey || altKey;
  }

  // Teams opens most links with window.open. It uses it for other things too,
  // like signing in and calls, so only take over links. Passing on the address
  // Teams chose keeps the Safe Links check.
  const realOpen = window.open;

  function hookWindowOpen() {
    window.open = function (...details) {
      const [address, , features] = details;
      const url = address ? webAddress(address) : null;
      const target = url && destination(url);
      const isLink = target && (isClickedLink(target) || hasNoOpener(features));
      if (!isLink || click.skip || staysInTeams(target)) {
        log(`left to Teams: ${target ? target.hostname : 'a window of its own'}`);
        return realOpen.apply(window, details);
      }
      click.done = true;
      openLink(url, target);
      return null;
    };
  }

  // Teams may add things after the "?" of a link, so compare what's before it.
  function isClickedLink(url) {
    const { link } = click;
    return Boolean(link) && link.origin === url.origin && link.pathname === url.pathname;
  }

  // "noopener" means Teams gives up control of the new window, as it does for
  // links. It needs that control for its own windows, like signing in.
  function hasNoOpener(features) {
    return /\b(noopener|noreferrer)\b/.test(String(features || ''));
  }

  // --- 4. Picking the browser ------------------------------------------------

  // `url` is what gets opened. `target` is the website it leads to, which is
  // what the popup shows.
  function openLink(url, target) {
    if (MODE === 'ask') {
      askWhichBrowser(target, (browser) => handOver(browser, url));
    } else {
      handOver(MODE === 'preferred' ? PREFERRED : 'default', url);
    }
  }

  // --- 5. The popup ----------------------------------------------------------

  function askWhichBrowser(target, onPick) {
    document.getElementById('open-links-popup')?.remove();

    const popup = make('dialog', '', {
      width: '320px', padding: '20px', border: '1px solid GrayText',
      borderRadius: '12px', colorScheme: 'light dark', background: 'Canvas',
      color: 'CanvasText', font: '14px system-ui, sans-serif',
    });
    popup.id = 'open-links-popup';
    popup.setAttribute('aria-label', 'Open link in');

    popup.append(
      make('div', 'Open link in…', { fontSize: '16px', fontWeight: '600' }),
      make('div', target.hostname, { marginTop: '8px', fontWeight: '600', overflowWrap: 'anywhere' }),
      make('div', target.href, {
        margin: '4px 0 12px', maxHeight: '54px', overflow: 'auto',
        fontSize: '12px', overflowWrap: 'anywhere',
      }),
      choice('Default browser', () => onPick('default')),
      ...availableBrowsers().map((browser) => choice(browser, () => onPick(browser))),
      choice('Cancel', () => {}),
    );

    function choice(label, action) {
      const button = make('button', label, {
        display: 'block', width: '100%', marginTop: '8px', padding: '8px',
        font: 'inherit', cursor: 'pointer',
      });
      button.type = 'button';
      button.addEventListener('click', () => {
        popup.close();
        action();
      });
      return button;
    }

    // Keep Teams' own keyboard shortcuts out of the popup.
    for (const type of ['keydown', 'keypress', 'keyup']) {
      popup.addEventListener(type, (event) => event.stopPropagation());
    }
    popup.addEventListener('close', () => popup.remove());
    document.body.append(popup);
    popup.showModal();
    popup.querySelector('button').focus();
  }

  // Link addresses are written as plain text, never as HTML.
  function make(tag, text, style) {
    const element = document.createElement(tag);
    element.textContent = text;
    Object.assign(element.style, style);
    return element;
  }

  // --- 6. Handing the link to your computer ----------------------------------

  // A website can't start another browser. It can only hand the link to the
  // helper (see "Set up the helper" in this script's README), which opens the
  // browser.
  function handOver(browser, url) {
    const address = ON_MAC ? shortcutAddress(browser, url) : helperAddress(browser, url);
    if (ON_WINDOWS && address.length > WINDOWS_LIMIT) {
      log(`link to ${url.hostname} is too long to hand over, opening it here`);
      realOpen.call(window, url.href, '_blank', 'noopener');
      return;
    }
    log(`opening ${url.hostname} in: ${browser}`);
    const link = document.createElement('a');
    link.href = address;
    handingOver = true;
    link.click();
    setTimeout(() => {
      handingOver = false;
    }, 1000);
  }

  // On a Mac, the helper is a shortcut in the Shortcuts app.
  function shortcutAddress(browser, url) {
    const input = encodeURIComponent(`${browser} ${url.href}`);
    return `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT)}&input=text&text=${input}`;
  }

  // On Windows and Linux, the helper is a small script that opens addresses
  // starting with "teams-open-link:".
  function helperAddress(browser, url) {
    return `teams-open-link:${encodeURIComponent(browser)}:${url.href}`;
  }

  // Edge and Chrome on Windows ignore addresses over 2048 characters. This
  // leaves some room for characters they rewrite.
  const WINDOWS_LIMIT = 2000;

  let handingOver = false;

  // Browsers treat handing over a link like leaving the page, so Teams or the
  // Confirm Close script would ask "Leave site?". Teams stays open, so keep
  // that question away for a moment.
  function muteLeaveQuestion() {
    window.addEventListener('beforeunload', (event) => {
      if (handingOver) {
        event.stopImmediatePropagation();
      }
    });

    // Scripts that started before this one still get the event. For them,
    // switch off the two ways to ask the question.
    const proto = BeforeUnloadEvent.prototype;
    const realPrevent = proto.preventDefault;
    const realValue = Object.getOwnPropertyDescriptor(proto, 'returnValue');
    proto.preventDefault = function () {
      if (!handingOver) {
        realPrevent.call(this);
      }
    };
    Object.defineProperty(proto, 'returnValue', {
      ...realValue,
      set(value) {
        if (!handingOver) {
          realValue.set.call(this, value);
        }
      },
    });
  }

  // --- 7. Messages in the console --------------------------------------------

  function log(message) {
    if (LOG) {
      console.log(`[Open Links] ${message}`);
    }
  }

  function complain(message) {
    console.warn(`[Open Links] ${message}`);
  }

  start();
})();
