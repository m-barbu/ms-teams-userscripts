# Teams Open Links

Want to open MS Teams links in another browser? This script lets you choose. It
works on Mac, Windows and Linux, in a browser tab or with
[Teams as an app](../../README.md#teams-as-an-app).

Pick one of three _modes_ (ways of working):

- **`default`:** links open in your _default browser_. That's the one your
  computer uses when you click a link in any other app.
- **`ask`:** a small popup asks you each time.
- **`preferred`:** links always open in one browser you picked.

**Script:** [`teams-open-links.user.js`](teams-open-links.user.js)

---

## Steps

### 1. Add the script

Follow the setup in the [main README](../../README.md#setup).

### 2. Set up the helper

A website isn't allowed to start another browser. That rule keeps you safe. So
the script passes each link to a _helper_: a tiny program on your own computer
that opens the browser for you.

You only set it up once. Pick your computer:

- [Mac](guides/mac.md)
- [Windows](guides/windows.md)
- [Linux](guides/linux.md)

### 3. Pick a mode

Links open in your default browser at first. If you like that, you're done! If
not, [change the settings](guides/settings.md#pick-a-mode).

---

## More help

- [Settings](guides/settings.md): everything you can change.
- [Add another browser](guides/add-a-browser.md): for Brave and others.
- [Fix a problem](guides/problems.md): when a link won't open.

---

## Good to know

- **Skip the script once.** Hold **Cmd** (Mac) or **Ctrl** (Windows and Linux)
  while you click. The link opens as if the script wasn't there. Links in a
  message you're still writing have
  [their own setting](guides/settings.md#links-in-the-message-box).
- **Some things stay in Teams.** Files and meetings that Teams opens in its own
  window still open there.
- **You may need to log in again.** Each browser remembers its own logins.
- **Safe Links still works.** Some companies use this Microsoft check for
  dangerous websites. You may see its page for a moment.
- **Your links stay private.** The script gives them only to the helper on your
  own computer.

---

## Removing it

1. Delete the script from Tampermonkey (or Violentmonkey, if you use that).
2. Remove the helper: [Mac](guides/mac.md#remove-the-helper),
   [Windows](guides/windows.md#remove-the-helper) or
   [Linux](guides/linux.md#remove-the-helper).
