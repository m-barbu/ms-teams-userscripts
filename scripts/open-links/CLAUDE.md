# Notes for Teams Open Links

This script supports macOS, Windows and Linux. Keep every step, setting and
message working for all three. macOS uses a shortcut (`shortcuts://`); the
others use a helper registered for `teams-open-link:`.

## Layout

- `README.md`: the short overview and the three steps. Details go in a guide.
- `guides/`: one short page per topic, and one per system. Tips for a single
  system go in that system's guide.
- `sources/`: the helper scripts people copy. Guides link to them and never
  repeat their code. Each installer stays one file that works when pasted, so
  nobody has to download or run a file.

## Security rules

- Any website can call the helpers, and links come from other people. Each
  helper only opens `http(s)` links, only in browsers from its own list, and
  never puts the link into code that gets run.
- On Windows, call the helper with `-File`, never `-Command`: the address
  would run as PowerShell code.
- Hand over the address Teams chose, not the one in the message, so Safe
  Links still checks it.

## How Teams opens links

Read from Teams' public code on 2026-12-28 (`atp-safelinks-helper`):

- A click handler stops the browser's own action, waits for the Safe Links
  policy, then calls `window.open(address, '_blank', 'noopener,noreferrer')`.
- With Safe Links on, the address is
  `<Teams' file host>/evergreen-assets/safelinks/2/atp-safelinks.html?url=…`.
  That host changes: it was `statics.teams.cdn.office.net` and is now
  `teams.public.onecdn.static.microsoft`. Never rely on the host alone.
- Otherwise it's the link itself, sometimes with extra parameters such as
  `linkOpenTime` or `clickparams`.

Links in the message box, read from the same code on 2026-12-30:

- The box is CKEditor 5 with Teams' own link plugin. Links are normal
  `<a href>` elements in an editable area (`isContentEditable`).
- That plugin has no click handler that opens links. In the app, Cmd/Ctrl +
  click still opens them in the browser Teams runs in. How it does that is
  unknown.
- When Teams doesn't handle a click there, the script opens the link itself,
  so Safe Links doesn't check it.

## Handing over a link

Tested 2026-12-28 in Chromium and Firefox:

- A hidden `<iframe>` is blocked by a `frame-src` policy.
- `target="_blank"` opens a stray browser window from an app window.
- A click on a detached `<a>` works, but fires `beforeunload`. In Chromium,
  a capturing listener doesn't run before older ones, so
  `muteLeaveQuestion()` also switches off `preventDefault` and `returnValue`.
- On Linux desktops such as GNOME, Chromium asks the desktop portal, not
  `xdg-open`. The portal only finds the helper through `mimeinfo.cache`, so
  testing with `xdg-open` isn't enough. Not every system has
  `update-desktop-database`, and `gio mime` doesn't help, so
  `linux-install.sh` adds the line itself.
- Chromium on Windows drops addresses over 2048 characters (`kMaxUrlLength`
  in `platform_util_win.cc`). So `helperAddress()` leaves the link as
  it is instead of encoding it again.

## Testing

- Real hand-overs open a browser dialog that blocks later clicks. Record the
  address in most tests, and launch only one for real.
- The helpers are in `sources/`. Test them with a fake `open`,
  `Start-Process` (`nix shell nixpkgs#powershell -c pwsh`) or browser
  command. Install the Linux one with `HOME` and the `XDG_*_HOME` variables
  set to a temporary folder, and test clicks inside `dbus-run-session` with
  its own `xdg-desktop-portal`. Otherwise they reach the real desktop.
