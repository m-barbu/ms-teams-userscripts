// ==UserScript==
// @name         Teams Local Avatars
// @namespace    local.teams.avatars
// @version      1.0.0
// @description  Give Teams contacts a profile picture of your choosing, shown only in your browser.
// @match        https://teams.microsoft.com/*
// @match        https://teams.cloud.microsoft/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ===========================================================================
  // 1. YOUR PHOTOS
  //    Key:   the person's email, display name, or ID (case doesn't matter).
  //    Value: a data: URL of the picture -- see README.md for how to make one,
  //           or use placeholder('AB', '#color') to test with coloured initials.
  // ===========================================================================
  const PHOTOS = {
    'jane.doe@contoso.com': placeholder('JD', '#b4472e'),
    'John Smith':           placeholder('JS', '#2e6fb4'),
  };

  // ===========================================================================
  // 2. DEBUG = true prints every avatar Teams asks for in the console
  //    (Cmd+Option+K). Use it to find the right key for each person.
  // ===========================================================================
  const DEBUG = true;

  // ---------------------------------------------------------------------------

  function placeholder(initials, color) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
      `<rect width="96" height="96" fill="${color}"/>` +
      '<text x="48" y="60" font-size="36" font-family="Helvetica" fill="#fff" ' +
      `text-anchor="middle">${initials}</text></svg>`;
    return 'data:image/svg+xml;base64,' + btoa(svg);
  }

  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  const table = new Map(Object.entries(PHOTOS).map(([k, v]) => [norm(k), v]));

  const logged = new Set();
  const logOnce = (msg, ...rest) => {
    if (!DEBUG || logged.has(msg)) return;
    logged.add(msg);
    console.log('%c[avatars]', 'color:#b4472e;font-weight:bold', msg, ...rest);
  };

  // --- Which person is this request for? ------------------------------------

  // Avatar URLs look like:
  //   /api/mt/<region>/beta/users/8:orgid:<guid>/profilepicturev2?displayname=Jane%20Doe&size=HR64x64
  //   /api/mt/<region>/beta/users/jane.doe@contoso.com/profilepicturev2
  //   graph.microsoft.com/v1.0/users/<id>/photo/$value
  const AVATAR_PATH = /profilepicture|\/photos?(\/|$)/i;
  const ID_PARAMS = ['upn', 'userid', 'objectid', 'mri', 'user', 'id', 'displayname'];
  const stripPrefix = (s) => s.replace(/^\d+:orgid:/i, '');

  function keysFor(rawUrl) {
    if (!rawUrl || /^(data|blob):/i.test(rawUrl)) return [];
    let url;
    try { url = new URL(rawUrl, location.href); } catch { return []; }
    if (!AVATAR_PATH.test(url.pathname)) return [];

    const keys = [];
    const inPath = url.pathname.match(/\/users\/([^/]+)\//i);
    if (inPath) keys.push(stripPrefix(decodeURIComponent(inPath[1])));
    for (const [name, value] of url.searchParams) {
      if (ID_PARAMS.includes(name.toLowerCase())) keys.push(stripPrefix(value));
    }
    return keys.map(norm).filter(Boolean);
  }

  function photoFor(url) {
    const keys = keysFor(url);
    if (!keys.length) return null;

    const key = keys.find((k) => table.has(k));
    if (key) {
      logOnce(`using your photo for "${key}"`);
      return table.get(key);
    }
    logOnce(`no photo for: ${keys.map((k) => `"${k}"`).join(' or ')}`);
    return null;
  }

  // --- data: URL -> Blob (no network request, so Teams' CSP doesn't block it)

  function toBlob(dataUrl) {
    const comma = dataUrl.indexOf(',');
    const meta = dataUrl.slice(0, comma);
    const body = dataUrl.slice(comma + 1);
    const type = (meta.match(/^data:([^;,]+)/) || [])[1] || 'image/png';

    if (!/;base64/i.test(meta)) return new Blob([decodeURIComponent(body)], { type });
    const bin = atob(body);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new Blob([bytes], { type });
  }

  // --- Hook 1: fetch() -------------------------------------------------------

  const nativeFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = input instanceof Request ? input.url : String(input);
    const photo = photoFor(url);
    if (photo) {
      const blob = toBlob(photo);
      return Promise.resolve(new Response(blob, {
        status: 200,
        headers: { 'Content-Type': blob.type, 'Content-Length': String(blob.size) },
      }));
    }
    return nativeFetch.apply(this, arguments);
  };

  // --- Hook 2: XMLHttpRequest ------------------------------------------------

  const XHR = XMLHttpRequest.prototype;
  const nativeOpen = XHR.open;
  const nativeSend = XHR.send;

  XHR.open = function (method, url) {
    this._avatarUrl = String(url);
    return nativeOpen.apply(this, arguments);
  };

  XHR.send = function () {
    const photo = photoFor(this._avatarUrl);
    const binary = this.responseType === 'blob' || this.responseType === 'arraybuffer';
    if (!photo || !binary) return nativeSend.apply(this, arguments);

    const xhr = this;
    const blob = toBlob(photo);
    const fake = (name, value) =>
      Object.defineProperty(xhr, name, { configurable: true, get: () => value });

    const respond = (body) => {
      fake('readyState', 4);
      fake('status', 200);
      fake('statusText', 'OK');
      fake('responseURL', xhr._avatarUrl);
      fake('response', body);
      // dispatchEvent also triggers xhr.onreadystatechange / onload / onloadend
      for (const type of ['readystatechange', 'load', 'loadend']) {
        xhr.dispatchEvent(new ProgressEvent(type));
      }
    };

    if (xhr.responseType === 'arraybuffer') blob.arrayBuffer().then(respond);
    else setTimeout(() => respond(blob), 0);
  };

  // --- Hook 3: <img src="..."> -----------------------------------------------

  function fixImg(img) {
    const photo = photoFor(img.src);
    if (!photo) return;
    img.removeAttribute('srcset');
    img.src = photo;
  }

  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') { fixImg(r.target); continue; }
      for (const node of r.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.tagName === 'IMG') fixImg(node);
        else node.querySelectorAll('img[src]').forEach(fixImg);
      }
    }
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src'],
  });

  document.querySelectorAll('img[src]').forEach(fixImg);

  if (DEBUG) console.log('%c[avatars]', 'color:#b4472e;font-weight:bold',
    `running, ${table.size} photo(s) configured`);
})();
