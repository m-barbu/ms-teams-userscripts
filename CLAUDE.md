# How I work on this repo

## Who reads it

- People who aren't JavaScript developers. Write `README.md` for a curious
  13-year-old (ELI13): short sentences, plain words, and explain any term
  (console, data URL, ID) the first time it appears.
- The script runs on a corporate macOS laptop, inside Teams, in Firefox,
  Edge or Chrome. Edge and Chrome need Tampermonkey with "Allow User
  Scripts" (or Developer mode) switched on.

## Code style

- Each script is one file, pasted by hand into a userscript manager:
  `teams-local-avatars.user.js`, `teams-confirm-close.user.js` and
  `teams-keep-available.user.js`. Keep it that way: no build step, no
  `@require`, no `@updateURL`/`@downloadURL`, and keep `@grant none`.
- Settings go at the top, under a banner. Everything below "HOW IT WORKS"
  should never need editing.
- Split the code into numbered sections of small, well-named functions.
  `start()` near the top reads like a table of contents. `start();` is called
  on the last line, so every `const` above it is ready.
- Always use curly braces, even around a single-statement `if`, `else` or
  loop body. Put the body on its own line.
- Comments say what a block does, or why when it's not obvious. No CYA
  comments: don't defend choices, list rejected options or hedge.

## Security rules

- Text from the network (URLs, display names, response headers) is
  untrusted. It must never reach a console line meant to be pasted into the
  script without `JSON.stringify` (for values) or `tidy()` (for names and
  comments).
- Only treat `https` requests to Microsoft hosts as avatars (`MICROSOFT`),
  and only accept IDs that are a GUID or a well-formed email.
- `PHOTOS` accepts only raster `data:` URLs and `placeholder()` entries.
  SVG and other types can carry scripts that would run as Teams.
- The script never sends data anywhere.

## Testing

- There's no system Node or Python. Use `nix shell nixpkgs#nodejs -c node ...`.
- `node --check teams-local-avatars.user.js` checks syntax. Behaviour can be
  tested by running the script in a fake `window` (stub `fetch`,
  `XMLHttpRequest`, `MutationObserver`, `document`) and feeding it URLs.
- Firefox can be driven with Playwright, but it's a logged-in work session:
  ask first.

## How Teams behaves

- For people without a photo, Teams answers 200 with a 64×64 JPEG of their
  initials, not a 404. So the script can't tell from the answer who has a
  real photo.
- Decided 2026-12-22: no automatic "has a photo?" detection. The script logs
  every person once, as soon as Teams asks for their picture, and the user
  picks who to add. `LOG` is just `true`/`false`. (Counting colours worked,
  with initials pictures at 32–39 colours against 91–301 for photos, but was
  dropped as more machinery than the job needs.)
- In practice Teams loads avatars through `<img>` tags, with the
  `displayname` query parameter in lowercase.

## Gotchas

- Claude's Edit and Write tools turn `\u2028`/`\u2029` escapes into the raw
  characters, which breaks the regex in `tidy()`. After editing, check with
  `grep -cP '[\x{2028}\x{2029}]' teams-local-avatars.user.js`. It must print 0.

## Git

- Commit only when asked. Bump `@version` when the script changes.
