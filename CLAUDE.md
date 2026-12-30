# How I work on this repo

## Layout

- `README.md`: the list of scripts, plus everything they share: installing
  Tampermonkey, adding a script, the console, Teams as an app, running in
  the background, IT policies, staying safe.
- `scripts/<name>/`: one folder per script, holding `teams-<name>.user.js`
  and a `README.md` with only that script's steps. It links to the main
  README for shared things instead of repeating them. A folder may also have
  a `CLAUDE.md` with notes for that script alone. If the README gets long,
  split it into short pages in `guides/`, and keep other code people copy in
  `sources/` (see `scripts/open-links/`).

## Adding a script

1. Create `scripts/<name>/teams-<name>.user.js`, at `@version 1.0.0`, with
   its own `@namespace` under `local.teams.`. Copy the header and layout of
   `scripts/confirm-close/teams-confirm-close.user.js`.
2. Write `scripts/<name>/README.md`: what the script does, a link to its
   file, a pointer to the main README's setup, then only its own steps and
   settings.
3. Add a row to the table in the main `README.md`. If the script needs
   something other scripts could share, explain it in the main README.
4. Run the checks under Testing.

## Who reads it

- People who aren't JavaScript developers. Write every README for a curious
  13-year-old (ELI13): short sentences, plain words, and explain any term
  (console, data URL, ID) the first time it appears.
- They use macOS, Windows or Linux, often on a corporate laptop. Give steps
  and keys for all three.
- The scripts run inside Teams, in Firefox, Edge or Chrome. Edge and Chrome
  need Tampermonkey with "Allow User Scripts" (or Developer mode) switched on.

## Code style

- Each script is one file, pasted by hand into a userscript manager. Keep
  it that way: no build step, no `@require`, no `@updateURL`/`@downloadURL`,
  and keep `@grant none`. Match both Teams hosts (`teams.microsoft.com`,
  `teams.cloud.microsoft`).
- Settings go at the top, under a banner. Everything below "HOW IT WORKS"
  should never need editing.
- Split the code into numbered sections of small, well-named functions.
  `start()` near the top reads like a table of contents. `start();` is called
  on the last line, so every `const` above it is ready.
- Always use curly braces, even around a single-statement `if`, `else` or
  loop body. Put the body on its own line.
- Comments say what a block does, or why when it's not obvious. No CYA
  comments: don't defend choices, list rejected options or hedge.
- Point comments at README headings, not step numbers.

## Security rules

- Text from the network (URLs, display names, response headers) is
  untrusted. It must never reach a console line meant to be pasted into a
  script without `JSON.stringify` (for values) or a cleaning function like
  `tidy()` (for names and comments).
- The scripts never send data anywhere.

## Testing

- There's no system Node or Python. Use `nix shell nixpkgs#nodejs -c node ...`.
- Check every script's syntax:
  `for f in scripts/*/*.user.js; do node --check "$f"; done`.
- Behaviour can be tested by running a script in a fake `window` (stub what
  it uses: `fetch`, `XMLHttpRequest`, `MutationObserver`, `document`,
  `matchMedia`, timers) and checking what it does. Inside Node's `vm`,
  `window` is the context's global, not the object passed in, so dispatch
  window events from inside the context.
- Firefox can be driven with Playwright, but it's a logged-in work session:
  ask first.

## Gotchas

- Claude's Edit and Write tools turn ` `/` ` escapes into the raw
  characters, which breaks regexes like the one in `tidy()`. After editing,
  check with `grep -cP '[\x{2028}\x{2029}]' scripts/*/*.user.js`. Every
  count must be 0.

## Git

- Commit only when asked. Bump `@version` of each script that changes.
