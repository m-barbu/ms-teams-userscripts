# Teams Confirm Close

Teams only sends you notifications while it's open, so it's best to hide
its window instead of closing it (see
[Keeping Teams running in the background](../../README.md#keeping-teams-running-in-the-background)).
This script helps you remember.

When you close the Teams window, the browser first asks **"Leave site?"**.
Click **Cancel**, then
[hide Teams](../../README.md#keeping-teams-running-in-the-background) instead.

**Script:** [`teams-confirm-close.user.js`](teams-confirm-close.user.js)

It's made for [Teams as an app](../../README.md#teams-as-an-app). First do
the setup in the [main README](../../README.md#setup)
and add this script. There's nothing else to set up.

---

## Good to know

- The question only appears once you've clicked or typed in Teams.
- Reloading Teams asks too. If Teams reloads itself to update, it waits
  until you answer.
- It only asks in the app window. To make it ask in a normal browser tab
  too, change `const APP_WINDOW_ONLY = true;` to `false`.
