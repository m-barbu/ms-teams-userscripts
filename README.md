# Microsoft Teams userscripts

Small add-ons for Teams on the web (`teams.microsoft.com` or
`teams.cloud.microsoft`), in Firefox, Microsoft Edge or Google Chrome. They
run only in your own browser, on Mac, Windows or Linux. They don't change the
Teams desktop app.

## The scripts

| Script                                       | What it does                                                         |
| -------------------------------------------- | -------------------------------------------------------------------- |
| [Local avatars](scripts/local-avatars/)      | Give people a profile picture of your choosing. Only you see it.     |
| [Confirm close](scripts/confirm-close/)      | Ask "Leave site?" before Teams closes, so you can hide it instead.   |
| [Keep available](scripts/keep-available/)    | Keep your status Available while Teams runs in the background.       |
| [Open links](scripts/open-links/)            | Open links from Teams in the browser you choose.                     |

Each one works on its own. Use one, some or all.

First do the setup below, once (about 5 minutes). Then follow the steps in
the folder of each script you want.

---

## Setup

### 1. Install a userscript manager

A *userscript* is a small program that runs on a website while you use it.
To run one, you need a browser add-on called a *userscript manager*.
Install **Tampermonkey**. It works in all three browsers:

- **Firefox:** [Tampermonkey for Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
  [Violentmonkey](https://addons.mozilla.org/firefox/addon/violentmonkey/)
  works too, if you prefer it.
- **Edge:** [Tampermonkey for Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd).
- **Chrome:** [Tampermonkey for Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).

**Edge and Chrome only: two extra things.**

- **Let it run scripts.** These browsers block userscripts until you say
  yes. Type `edge://extensions` (Edge) or `chrome://extensions` (Chrome)
  into the address bar and press Enter. Click **Details** under
  Tampermonkey and switch on **Allow User Scripts**. If there's no such
  switch, turn on **Developer mode** on the extensions page instead. Without
  this, Tampermonkey installs fine but runs nothing.
- **Pin the icon.** New add-ons hide behind the puzzle-piece button in the
  toolbar. Click it, then the pin next to Tampermonkey, so its icon stays
  visible.

### 2. Add a script

Every script is a single file ending in `.user.js`, inside its folder in
`scripts`. To add one:

1. Click the add-on's icon in the toolbar, then **Create a new script** (or **+**).
2. Delete the text that's already there.
3. Copy everything in the script's `.user.js` file, paste it in, and save.
4. Reload Teams.

To change a script's settings later, click the add-on's icon, then the
script's name. Settings are at the top, under `SETTINGS`.

---

## Good to know

### The console

The *console* is a panel where websites and scripts print messages. Some
scripts print things there for you. The keys to open it are:

- **Firefox:** Cmd + Option + K (Mac) or Ctrl + Shift + K (Windows, Linux)
- **Edge or Chrome:** Cmd + Option + J (Mac) or Ctrl + Shift + J (Windows,
  Linux)

### Teams as an app

Edge and Chrome can install Teams as an *app*. Then Teams runs in its own
window, without tabs or an address bar, and has its own icon in the Dock
(Mac) or taskbar (Windows and Linux). To install it in Edge, open Teams, click
the **⋯** menu, then **Apps** → **Install this site as an app**.

### Keeping Teams running in the background

Teams only sends you *notifications* (the pop-ups for new messages) while
it's open. If you close its window, they stop. So don't close it. Hide it
instead:

- **Mac:** press **Cmd + H** to hide the window, or **Cmd + M** to shrink it
  into the Dock.
- **Windows:** click the **–** button at the top of the window.
- **Linux:** click the **–** button at the top of the window. If there isn't
  one, as in GNOME, press **Super + H**. Super is the key with the Windows
  logo.

Click the Teams icon in the Dock or taskbar to bring it back.

**In Edge, also do this:** type `edge://settings/system` into the address
bar. Under **"Never put these sites to sleep"**, add `teams.microsoft.com`
and `teams.cloud.microsoft`. Otherwise Edge may pause a hidden Teams to save
power, and then notifications and scripts stop.

---

## If something goes wrong

**A script doesn't seem to run.**
Check that the add-on and the script are both switched on. Then reload
Teams fully with **Cmd + Shift + R** (on Windows and Linux, **Ctrl + Shift +
R**). In Edge or Chrome, also check the **Allow User Scripts** switch from
setup step 1. Each script's own README has more tips.

**Edge or Chrome won't install the add-on, or the switch is greyed out.**
Work laptops are often set up by the company's IT team, and they can block
add-ons. To see if that's the case, type `edge://policy` or
`chrome://policy` into the address bar. A *policy* is a rule IT has set for
your browser. Rules with `Extension` in their name are about add-ons. If one
blocks Tampermonkey, the scripts can't run in that browser. Ask IT, or use
another browser they allow.

---

## Staying safe

- Only paste lines that a script itself printed. Never paste code someone
  sends you into a script.
- Keep your add-on's cloud sync turned off. Your settings can hold
  colleagues' names, IDs and photos, and sync would copy them to your
  personal Dropbox, Google Drive or browser account.
- The scripts never send anything anywhere, and they only change when you
  edit them.
