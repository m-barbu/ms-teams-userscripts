// ==UserScript==
// @name         Teams Local Avatars
// @namespace    local.teams.avatars
// @version      1.4.3
// @description  Give Teams contacts a profile picture of your choosing, shown only in your browser.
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

  // Who gets which picture.
  //   Left:  the person's ID or display name, copied from the console.
  //   Right: a picture made with the command for your computer in this script's
  //          README ("Turn a photo into text"), or
  //          placeholder('AB', '#color') for coloured initials.
  const PHOTOS = {
    'Jane Doe':   placeholder('JD', '#b4472e'),
    'John Smith': placeholder('JS', '#2e6fb4'),
  };

  // true:  print each person Teams shows in the console (the main README
  //        shows how to open it), with a line ready to paste into PHOTOS.
  // false: print nothing. Switch to this once your list is done.
  const LOG = true;

  // ===========================================================================
  //  HOW IT WORKS: nothing below needs changing
  // ===========================================================================

  function start() {
    const photos = loadPhotos(PHOTOS);
    hookFetch(photos);
    hookXhr(photos);
    hookImages(photos);
    if (LOG) {
      say(`running, ${photos.size} photo(s) configured`);
    }
  }

  // --- 1. Your photo list ----------------------------------------------------

  function placeholder(initials, color) {
    return { initials, color };
  }

  function drawPlaceholder({ initials, color }) {
    const xml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
      `<rect width="96" height="96" fill="${xml(color)}"/>` +
      '<text x="48" y="60" font-size="36" font-family="Helvetica" fill="#fff" ' +
      `text-anchor="middle">${xml(initials)}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  // SVG files can contain code, so only plain picture types are accepted.
  const PICTURE = /^data:image\/(png|jpeg|gif|webp|avif)[;,]/i;

  // Turns PHOTOS into a table: simplified key -> { url, blob }.
  function loadPhotos(list) {
    const table = new Map();
    for (const [key, value] of Object.entries(list)) {
      try {
        const url = value && typeof value === 'object' ? drawPlaceholder(value)
                  : PICTURE.test(value) ? value
                  : null;
        if (!url) {
          throw new Error();
        }
        table.set(simplify(key), { url, blob: dataUrlToBlob(url) });
      } catch {
        say(`skipped ${JSON.stringify(key)}: use a PNG, JPEG, GIF or WebP picture (see README)`);
      }
    }
    return table;
  }

  // Finds the picture for this person, if they're in PHOTOS.
  function lookup(photos, who) {
    if (!who) {
      return null;
    }
    const key = who.keys.find((k) => photos.has(k));
    const photo = key ? photos.get(key) : null;
    announce(who, photo);
    return photo;
  }

  // --- 2. Is this a request for someone's picture? ---------------------------

  // Teams asks for pictures at addresses like:
  //   https://teams.microsoft.com/api/mt/.../users/<you>/profilepicturev2/8:orgid:<their-id>?displayName=Jane%20Doe
  //   https://graph.microsoft.com/v1.0/users/<their-id>/photo/$value
  const MICROSOFT = /(^|\.)(microsoft\.com|cloud\.microsoft|skype\.com|office\.com|office\.net)$/i;
  const PICTURE_PATH = /profilepicture|\/photos?(\/|$)/i;
  const ID_PARAMS = ['upn', 'userid', 'objectid', 'mri', 'user', 'id'];
  const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const EMAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;

  // Returns { id, name, keys } for a person's picture, otherwise null.
  function whoIs(address) {
    const url = parseUrl(address);
    if (!url || url.protocol !== 'https:' || !MICROSOFT.test(url.hostname)) {
      return null;
    }
    if (!PICTURE_PATH.test(url.pathname)) {
      return null;
    }

    let name = '';
    const ids = [];
    for (const [param, value] of url.searchParams) {
      const p = param.toLowerCase();
      if (p === 'displayname') {
        name = value;
      } else if (ID_PARAMS.includes(p)) {
        ids.push(withoutPrefix(value));
      }
    }

    // Their ID comes after "profilepicturev2/"; the "/users/<id>/" before it is you.
    const afterPicture = url.pathname.match(/\/(?:profilepicture\w*|photos?)\/([^/$][^/]*)/i);
    const afterUsers = url.pathname.match(/\/users\/([^/]+)\//i);
    const pathId = (afterPicture || afterUsers || [])[1];
    if (pathId) {
      ids.push(withoutPrefix(decode(pathId)));
    }

    // Group chats, teams and channels have other kinds of ID: skip them.
    const id = ids.find((x) => GUID.test(x) || EMAIL.test(x));
    if (!id) {
      return null;
    }
    return { id, name, keys: [id, ...ids, name].map(simplify).filter(Boolean) };
  }

  // --- 3. Console messages ---------------------------------------------------

  const said = new Set();

  function say(...words) {
    console.log('%c[avatars]', 'color:#b4472e;font-weight:bold', ...words);
  }

  function sayOnce(tag, ...words) {
    if (said.has(tag)) {
      return;
    }
    said.add(tag);
    say(...words);
  }

  // Prints each person once: that their picture was replaced, or else a line
  // ready to paste into PHOTOS.
  function announce(who, photo) {
    if (!LOG) {
      return;
    }
    const name = tidy(who.name);
    if (photo) {
      sayOnce('replaced:' + who.id, `replaced: ${name || who.id}`);
    } else {
      sayOnce('seen:' + who.id,
        `${name || who.id}\n` +
        `    ${JSON.stringify(who.id)}: placeholder(${JSON.stringify(initialsOf(name))}, '#3f7d44'),  // ${name}`);
    }
  }

  function initialsOf(name) {
    const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
    const first = (word) => ((word || '').match(/[\p{L}\p{N}]/u) || [''])[0];
    return (first(words[0]) + (words.length > 1 ? first(words.at(-1)) : '')).toUpperCase() || '?';
  }

  // --- 4. Listening in: Teams loads pictures three ways ----------------------

  // fetch(): the usual way pages download things.
  function hookFetch(photos) {
    const realFetch = window.fetch;
    window.fetch = function (input) {
      const who = whoIs(input instanceof Request ? input.url : String(input));
      const photo = lookup(photos, who);
      if (photo) {
        return Promise.resolve(new Response(photo.blob, {
          status: 200,
          headers: { 'Content-Type': photo.blob.type, 'Content-Length': String(photo.blob.size) },
        }));
      }

      return realFetch.apply(this, arguments);
    };
  }

  // XMLHttpRequest: the older way, still used in places.
  function hookXhr(photos) {
    const proto = XMLHttpRequest.prototype;
    const realOpen = proto.open;
    const realSend = proto.send;

    proto.open = function (method, url) {
      this._avatarUrl = String(url);
      this._avatarWho = whoIs(this._avatarUrl);
      return realOpen.apply(this, arguments);
    };

    proto.send = function () {
      const who = this._avatarWho;
      const photo = lookup(photos, who);
      const wantsFile = this.responseType === 'blob' || this.responseType === 'arraybuffer';
      if (photo && wantsFile) {
        return fakeXhrAnswer(this, photo.blob);
      }
      return realSend.apply(this, arguments);
    };
  }

  // Makes an XMLHttpRequest look finished, with our picture as the answer.
  function fakeXhrAnswer(xhr, blob) {
    const finish = (body) => {
      const fake = { readyState: 4, status: 200, statusText: 'OK', responseURL: xhr._avatarUrl, response: body };
      for (const [prop, value] of Object.entries(fake)) {
        Object.defineProperty(xhr, prop, { configurable: true, get: () => value });
      }
      // These also run xhr.onreadystatechange, xhr.onload and xhr.onloadend.
      for (const type of ['readystatechange', 'load', 'loadend']) {
        xhr.dispatchEvent(new ProgressEvent(type));
      }
    };
    if (xhr.responseType === 'arraybuffer') {
      blob.arrayBuffer().then(finish);
    } else {
      setTimeout(() => finish(blob), 0);
    }
  }

  // <img>: pictures on the page get swapped directly.
  function hookImages(photos) {
    const check = (img) => {
      const who = whoIs(img.src);
      if (!who) {
        return;
      }
      const photo = lookup(photos, who);
      if (photo) {
        img.removeAttribute('srcset');
        img.src = photo.url;
      }
    };

    new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'attributes') {
          check(change.target);
          continue;
        }
        for (const node of change.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) {
            continue;
          }
          if (node.tagName === 'IMG') {
            check(node);
          } else {
            node.querySelectorAll('img[src]').forEach(check);
          }
        }
      }
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

    document.querySelectorAll('img[src]').forEach(check);
  }

  // --- 5. Small helpers ------------------------------------------------------

  // "  Jane   DOE " -> "jane doe", so case and spacing don't matter.
  function simplify(text) {
    return String(text).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  // "8:orgid:<id>" -> "<id>"
  function withoutPrefix(id) {
    return id.replace(/^\d+:orgid:/i, '');
  }

  // Removes line breaks and invisible characters from text Teams sent.
  function tidy(text) {
    return String(text || '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ');
  }

  function decode(text) {
    try { return decodeURIComponent(text); } catch { return text; }
  }

  function parseUrl(address) {
    try { return new URL(address, location.href); } catch { return null; }
  }

  // Turns a data: URL back into a file in memory, so nothing is downloaded.
  function dataUrlToBlob(url) {
    const comma = url.indexOf(',');
    const meta = url.slice(0, comma);
    const body = url.slice(comma + 1);
    const type = meta.slice('data:'.length).split(';')[0] || 'image/png';
    if (!/;base64/i.test(meta)) {
      return new Blob([decodeURIComponent(body)], { type });
    }
    return new Blob([Uint8Array.from(atob(body), (c) => c.charCodeAt(0))], { type });
  }

  start();
})();
