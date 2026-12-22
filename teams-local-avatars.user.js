// ==UserScript==
// @name         Teams Local Avatars
// @namespace    local.teams.avatars
// @version      1.2.1
// @description  Give Teams contacts a profile picture of your choosing, shown only in your browser.
// @match        https://teams.microsoft.com/*
// @match        https://teams.cloud.microsoft/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ===========================================================================
  // 1. YOUR PHOTOS
  //    Key:   the person's ID (best) or display name -- copy it from the console.
  //           Emails don't work: Teams doesn't put them in picture requests.
  //    Value: a data: URL of the picture -- see README.md for how to make one,
  //           or use placeholder('AB', '#color') to test with coloured initials.
  // ===========================================================================
  const PHOTOS = {
    'jane.doe@contoso.com': placeholder('JD', '#b4472e'),
    'John Smith':           placeholder('JS', '#2e6fb4'),
  };

  // ===========================================================================
  // 2. What to print in the console (Cmd+Option+K):
  //    'missing' -- people who have no Teams photo, with a line ready to paste
  //    'all'     -- every avatar request, with what Teams answered
  //    'off'     -- nothing
  // ===========================================================================
  const LOG = 'missing';

  // ---------------------------------------------------------------------------

  function placeholder(initials, color) {
    const xml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
      `<rect width="96" height="96" fill="${xml(color)}"/>` +
      '<text x="48" y="60" font-size="36" font-family="Helvetica" fill="#fff" ' +
      `text-anchor="middle">${xml(initials)}</text></svg>`;
    // Not btoa(): it throws on letters like Ș or Ö and would stop the script.
    const url = 'data:image/svg+xml,' + encodeURIComponent(svg);
    (placeholder.made ||= new Set()).add(url);
    return url;
  }

  // Strip line breaks and other control characters from text that came from
  // the network before it goes into a console line meant to be pasted as code.
  const clean = (s) => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ');

  const say = (...a) => console.log('%c[avatars]', 'color:#b4472e;font-weight:bold', ...a);
  const said = new Set();
  const sayOnce = (id, ...a) => { if (!said.has(id)) { said.add(id); say(...a); } };

  // Accept plain pictures only, plus the SVGs placeholder() builds. Any other
  // SVG (or HTML) can hold a script, which would run as Teams, with your
  // login, if that picture were ever opened in a tab of its own.
  const RASTER = /^data:image\/(png|jpeg|gif|webp|avif)[;,]/i;
  const safePhoto = (v) => typeof v === 'string' && (RASTER.test(v) || !!placeholder.made?.has(v));

  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  const table = new Map();
  for (const [k, v] of Object.entries(PHOTOS)) {
    if (safePhoto(v)) table.set(norm(k), v);
    else say(`skipped ${JSON.stringify(k)}: use a PNG, JPEG, GIF or WebP data: URL (see README)`);
  }

  // --- Who is this request for? ---------------------------------------------

  // Avatar URLs look like:
  //   /api/mt/part/<region>/beta/users/<you>/profilepicturev2/8:orgid:<their-guid>?displayName=Jane%20Doe&size=HR64x64
  //   graph.microsoft.com/v1.0/users/<id>/photo/$value
  const AVATAR_PATH = /profilepicture|\/photos?(\/|$)/i;
  const ID_PARAMS = ['upn', 'userid', 'objectid', 'mri', 'user', 'id'];
  const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const EMAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;
  const stripPrefix = (s) => s.replace(/^\d+:orgid:/i, '');
  const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

  // Only Microsoft's own servers send avatars. Images from anywhere else (a
  // picture or card someone posts in a chat, say) are ignored, so outsiders
  // can't get their text into the console lines you copy from.
  const TRUSTED_HOST = /(^|\.)(microsoft\.com|cloud\.microsoft|skype\.com|office\.com|office\.net)$/i;

  // Returns { name, id, keys } or null if this isn't a person's avatar.
  function whoIs(rawUrl) {
    if (!rawUrl || /^(data|blob):/i.test(rawUrl)) return null;
    let url;
    try { url = new URL(rawUrl, location.href); } catch { return null; }
    if (url.protocol !== 'https:' || !TRUSTED_HOST.test(url.hostname)) return null;
    if (!AVATAR_PATH.test(url.pathname)) return null;

    let name = '';
    const ids = [];
    for (const [param, value] of url.searchParams) {
      const p = param.toLowerCase();
      if (p === 'displayname') name = value;
      else if (ID_PARAMS.includes(p)) ids.push(stripPrefix(value));
    }
    // The contact's ID comes after "profilepicturev2/" when present; the
    // "/users/<id>/" segment before it is the signed-in account.
    const afterPic = url.pathname.match(/\/(?:profilepicture\w*|photos?)\/([^/$][^/]*)/i);
    const inUsers = url.pathname.match(/\/users\/([^/]+)\//i);
    const pathId = afterPic ? afterPic[1] : inUsers && inUsers[1];
    if (pathId) ids.push(stripPrefix(safeDecode(pathId)));

    // Teams, channels and group chats aren't people -- skip them. Accept only
    // IDs that are plainly a GUID or an email, never arbitrary text.
    const id = ids.find((x) => GUID.test(x) || EMAIL.test(x));
    if (!id) return null;

    return { name, id, keys: [id, ...ids, name].map(norm).filter(Boolean) };
  }

  function photoFor(who) {
    const key = who && who.keys.find((k) => table.has(k));
    if (!key) return null;
    if (LOG === 'all') sayOnce('hit:' + key, `replaced: ${who.name || key}`);
    return table.get(key);
  }

  // --- Did Teams have a photo for them? -------------------------------------

  // Called with what Teams actually answered for someone not in PHOTOS.
  function report(who, status, type, size) {
    const missing = status !== 200 || size === 0 || !/^image\//i.test(type || '');

    const name = clean(who.name);
    if (LOG === 'all') {
      sayOnce('all:' + who.id,
        `${missing ? 'NO PHOTO ' : 'has photo'}  ${name || '?'}  ` +
        `[HTTP ${status}, ${clean(type) || 'no type'}, ${size} bytes]  key: ${JSON.stringify(who.id)}`);
    } else if (LOG === 'missing' && missing) {
      const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
      const letter = (w) => ((w || '').match(/[\p{L}\p{N}]/u) || [''])[0];
      const initials = (letter(words[0]) + (words.length > 1 ? letter(words.at(-1)) : '')).toUpperCase() || '?';
      // JSON.stringify quotes and escapes, so the pasted line stays plain data.
      sayOnce('miss:' + who.id,
        `no photo: ${name || who.id}\n` +
        `    ${JSON.stringify(who.id)}: placeholder(${JSON.stringify(initials)}, '#3f7d44'),  // ${name}`);
    }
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
    const who = whoIs(input instanceof Request ? input.url : String(input));
    const photo = photoFor(who);
    if (photo) {
      const blob = toBlob(photo);
      return Promise.resolve(new Response(blob, {
        status: 200,
        headers: { 'Content-Type': blob.type, 'Content-Length': String(blob.size) },
      }));
    }

    const pending = nativeFetch.apply(this, arguments);
    if (who && LOG !== 'off') {
      pending.then((res) => res.clone().blob().then((b) =>
        report(who, res.status, res.headers.get('content-type'), b.size)
      )).catch(() => report(who, 0, '', 0));
    }
    return pending;
  };

  // --- Hook 2: XMLHttpRequest ------------------------------------------------

  const XHR = XMLHttpRequest.prototype;
  const nativeOpen = XHR.open;
  const nativeSend = XHR.send;

  XHR.open = function (method, url) {
    this._avatarUrl = String(url);
    this._avatarWho = whoIs(this._avatarUrl);
    return nativeOpen.apply(this, arguments);
  };

  XHR.send = function () {
    const xhr = this;
    const who = xhr._avatarWho;
    const photo = photoFor(who);
    const binary = xhr.responseType === 'blob' || xhr.responseType === 'arraybuffer';

    if (!photo || !binary) {
      if (who && LOG !== 'off') {
        xhr.addEventListener('loadend', () => {
          const r = xhr.response;
          const size = !r ? 0 : r.size ?? r.byteLength ?? r.length ?? 0;
          report(who, xhr.status, xhr.getResponseHeader('content-type'), size);
        }, { once: true });
      }
      return nativeSend.apply(this, arguments);
    }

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
    const who = whoIs(img.src);
    if (!who) return;
    const photo = photoFor(who);
    if (photo) {
      img.removeAttribute('srcset');
      img.src = photo;
    } else if (LOG !== 'off') {
      img.addEventListener('load', () => report(who, 200, 'image/', img.naturalWidth), { once: true });
      img.addEventListener('error', () => report(who, 0, '', 0), { once: true });
    }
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

  if (LOG !== 'off') say(`running, ${table.size} photo(s) configured, logging: ${LOG}`);
})();
