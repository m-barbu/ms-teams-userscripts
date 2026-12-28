# Teams Keep Available

Teams changes your status to **Away** after 5 minutes without activity. This
script moves a pretend mouse over Teams once a minute, so you stay
**Available**.

A status you pick yourself, like Busy or Do not disturb, stays as it is.

**Script:** [`teams-keep-available.user.js`](teams-keep-available.user.js)

It's made for [Teams as an app](../../README.md#teams-as-an-app), running
[in the background](../../README.md#keeping-teams-running-in-the-background).
First do the setup in the [main README](../../README.md#setup)
and add this script.

---

## Steps

### 1. Check that it works

[Hide Teams](../../README.md#keeping-teams-running-in-the-background), use
other apps for 10 minutes, then look at your status in Teams on your phone.

### 2. Still going Away?

Change `const PRETEND_IN_FRONT = false;` to `true`, save, and reload Teams.
Then Teams always thinks its window is in front of you.

The catch: Teams may stop sending notifications, because it thinks you're
already looking at it.

---

## Settings

- **`EVERY_SECONDS`:** how often to move the pretend mouse. Keep it under
  300 (5 minutes).
- **`PRETEND_IN_FRONT`:** see step 2.
- **`LOG`:** change to `true` to see it working. The
  [console](../../README.md#the-console) then shows a line each time it
  moves the mouse.
