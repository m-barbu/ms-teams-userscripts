# Teams Open Links

Click a link in a Teams chat, and it opens in the browser that Teams runs
in. This script lets you pick another one. It works on Mac, Windows and
Linux.

It has three modes:

- **`default`:** links open in your *default browser*, the one your computer
  uses when you click a link in any other app.
- **`ask`:** a popup asks you each time.
- **`preferred`:** links always open in one browser you chose.

**Script:** [`teams-open-links.user.js`](teams-open-links.user.js)

It works with [Teams as an app](../../README.md#teams-as-an-app) or in a
normal browser tab. First do the setup in the
[main README](../../README.md#setup) and add this script. Then follow the
steps below.

---

## Steps

### 1. Set up the helper

For safety, a website can't start another browser. So the script hands each
link to a small *helper* on your computer, and the helper opens the browser.
You set it up once. Follow the part for your computer.

#### On a Mac

The helper is a *shortcut*: a small task for the **Shortcuts** app, which
comes with your Mac.

1. Open the **Shortcuts** app.
2. In the menu bar, click **Shortcuts** → **Settings** → **Advanced**. Switch
   on **Allow Running Scripts**.
3. Click **+** to make a new shortcut. Name it exactly `Open Teams Link`.
4. Search for the action **Run Shell Script** and add it.
5. Delete the text inside it and paste the text below.
6. Set **Shell** to `zsh`, **Input** to **Shortcut Input**, and **Pass
   Input** to **to stdin**. Leave **Run as Administrator** off.

```sh
# The script sends one line: the browser, a space, then the link.
input=$(cat)
browser=${input% *}
link=${input##* }

# Only open websites, not files or other apps.
case "$link" in
  http://*|https://*) ;;
  *) echo "Not a web link" >&2; exit 1 ;;
esac

# Only use the browsers in this list.
case "$browser" in
  "default") open "$link" ;;
  "Safari"|"Google Chrome"|"Firefox"|"Microsoft Edge") open -a "$browser" "$link" ;;
  *) echo "Unknown browser: $browser" >&2; exit 1 ;;
esac
```

#### On Windows

The helper is a small script for **PowerShell**, an app for typing commands
that comes with Windows. You don't need to be an administrator.

1. Click **Start**, type `PowerShell`, and open **Windows PowerShell**.
2. Paste the text below and press **Enter**. If PowerShell warns that you're
   pasting several lines, click **Paste anyway**.
3. Close PowerShell.

```powershell
# Save the helper in your own user folder.
$folder = "$env:LOCALAPPDATA\TeamsOpenLink"
$helper = "$folder\open-link.ps1"
New-Item -ItemType Directory -Force $folder | Out-Null
@'
param([string]$Address)

# Only use the browsers in this list.
$browsers = @{
  'Google Chrome'  = 'chrome.exe'
  'Firefox'        = 'firefox.exe'
  'Microsoft Edge' = 'msedge.exe'
}

# Only open websites, not files or other apps.
if ($Address -notmatch '^teams-open-link:([^:]+):(https?://[^\s"]+)\z') { exit 1 }
$browser = [uri]::UnescapeDataString($Matches[1])
$link = $Matches[2]

if ($browser -eq 'default') { Start-Process $link }
elseif ($browsers.ContainsKey($browser)) { Start-Process $browsers[$browser] -ArgumentList $link }
else { exit 1 }
'@ | Set-Content $helper

# Tell Windows to use the helper for addresses starting with "teams-open-link:".
$key = 'HKCU:\Software\Classes\teams-open-link'
$powershell = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$command = '"{0}" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "{1}" "%1"' -f $powershell, $helper
New-Item -Force "$key\shell\open\command" | Out-Null
Set-ItemProperty $key '(default)' 'URL:Teams Open Link'
Set-ItemProperty $key 'URL Protocol' ''
Set-ItemProperty "$key\shell\open\command" '(default)' $command
```

#### On Linux

The helper is a small script. You add it with the *terminal*, an app for
typing commands. You don't need `sudo` (administrator rights).

1. Open your terminal, type `bash` and press **Enter**.
2. Paste the text below and press **Enter**.
3. Close the terminal.

```sh
# Save the helper in your own user folder.
helper="$HOME/.local/share/teams-open-link/open-link.sh"
apps="$HOME/.local/share/applications"
mkdir -p "$(dirname "$helper")" "$apps"
cat > "$helper" <<'END'
#!/bin/sh
# Teams sends one address: teams-open-link:BROWSER:LINK
rest=${1#teams-open-link:}
browser=${rest%%:*}
link=${rest#*:}

# Only open websites, not files or other apps.
case "$link" in
  *[[:space:]]*) exit 1 ;;
  http://*|https://*) ;;
  *) exit 1 ;;
esac

# Use the first of these programs that is installed. Names with dots are
# Flatpak apps.
open_with() {
  for program in "$@"; do
    if command -v "$program" >/dev/null; then
      exec "$program" "$link"
    elif flatpak info "$program" >/dev/null 2>&1; then
      exec flatpak run "$program" "$link"
    fi
  done
  exit 1
}

# Only use the browsers in this list. A space in a name is sent as %20.
case "$(printf '%s' "$browser" | sed 's/%20/ /g')" in
  "default") exec xdg-open "$link" ;;
  "Google Chrome") open_with google-chrome google-chrome-stable com.google.Chrome ;;
  "Firefox") open_with firefox firefox-esr org.mozilla.firefox ;;
  "Microsoft Edge") open_with microsoft-edge microsoft-edge-stable com.microsoft.Edge ;;
  *) exit 1 ;;
esac
END
chmod +x "$helper"

# Tell Linux to use the helper for addresses starting with "teams-open-link:".
cat > "$apps/teams-open-link.desktop" <<END
[Desktop Entry]
Type=Application
Name=Teams Open Link
Exec=$helper %u
MimeType=x-scheme-handler/teams-open-link;
NoDisplay=true
END
xdg-mime default teams-open-link.desktop x-scheme-handler/teams-open-link

# Add the helper to your list of apps, so browsers can find it too.
list="$apps/mimeinfo.cache"
[ -f "$list" ] || echo '[MIME Cache]' > "$list"
grep -q teams-open-link "$list" ||
  echo 'x-scheme-handler/teams-open-link=teams-open-link.desktop;' >> "$list"
```

### 2. Try it

Reload Teams and click a link in a chat. The first time, your browser asks if
Teams may open another app. Tick **Always allow**, then click **Open**. The
app is called:

- **Mac:** Shortcuts. It may also ask if it can run the script. Click
  **Allow** or **Always Allow**.
- **Windows:** usually Windows PowerShell.
- **Linux:** xdg-open or Teams Open Link.

The link then opens in your default browser. To change which one that is:

- **Mac:** **System Settings** → **Desktop & Dock** → **Default web browser**.
- **Windows:** **Settings** → **Apps** → **Default apps**.
- **Linux:** usually **Settings** → **Default Applications** (or **Default
  Apps**).

### 3. Pick a mode

Change the word in `const MODE = 'default';` to `'ask'` or `'preferred'`.
For `'preferred'`, also put your browser's name in `PREFERRED`. Save, and
reload Teams.

---

## Settings

- **`MODE`:** `'default'`, `'ask'` or `'preferred'`.
- **`PREFERRED`:** the browser for the `'preferred'` mode.
- **`BROWSERS`:** the browsers the popup offers. Delete the ones you don't
  have. Safari only shows up on a Mac.
- **`KEEP_IN_TEAMS`:** websites whose links stay in Teams, such as meeting
  invites.
- **`MESSAGE_BOX`:** which click the script acts on in the box where you
  write messages. `MODE` still decides where the link opens.
  - `'never'`: none. The script leaves those links alone.
  - `'key'`: a click while you hold **Cmd** (Mac) or **Ctrl** (Windows and
    Linux). A normal click only moves the text cursor, so you can still edit
    the link.
  - `'click'`: a normal click.
- **`SHORTCUT`:** only for a Mac. The shortcut's name, if you called it
  something else.
- **`LOG`:** change to `true` to see a line in the
  [console](../../README.md#the-console) for each link.

### Adding another browser

Add its name in two places, spelled the same way in both:

1. In the script, to `BROWSERS`.
2. In the helper:
   - **Mac:** in the shortcut, add it to the line that starts with
     `"Safari"`, with a `|` between names. Use the name from your
     **Applications** folder, such as `"Brave Browser"`.
   - **Windows:** copy the text from step 1 again. Add a line under
     `'Microsoft Edge'`, such as `'Brave Browser' = 'brave.exe'`, and paste it
     all into PowerShell. The part on the right is the browser's program file.
   - **Linux:** copy the text from step 1 again. Add a line under
     `"Microsoft Edge"`, such as
     `"Brave Browser") open_with brave-browser com.brave.Browser ;;`, and
     paste it all into the terminal. After `open_with` come the commands or
     Flatpak names that start the browser.

---

## Good to know

- To skip the script for one link, hold **Cmd** (Mac) or **Ctrl** (Windows
  and Linux) while you click. The link then opens the way it did before. In
  the box where you write messages, the `MESSAGE_BOX`
  [setting](#settings) decides what that key does.
- Files, meetings and other things that Teams opens inside its own window
  still open there. If you choose to open a file in the browser, it opens in
  the browser you picked.
- Some companies use *Safe Links*, Microsoft's check for dangerous websites.
  The script keeps that check: you may see its page for a moment in the new
  browser. A link in a message you're still writing may open without the
  check, so only open links you trust there.
- The other browser has its own sign-ins. A work website may ask you to log
  in again there.
- On Windows, a PowerShell window may flash when a link opens. Very long
  links (about 2000 characters) open the normal way, because Edge and Chrome
  can't hand them over.
- The link goes only to the helper on your own computer.

---

## If something goes wrong

**Nothing happens at all.**
You may have clicked **Cancel** when the browser asked to open another app.
Reload Teams and try again. Also check that you did step 1, and that the
browser you picked is installed. If it still doesn't work, find out where it stops. Set `LOG` to
`true`, save, and reload Teams. Open the
[console](../../README.md#the-console), click the link again, and look for
lines that start with `[Open Links]`:

- **No `running` line:** the script isn't switched on. See the
  [main README](../../README.md#if-something-goes-wrong).
- **`click on a link`, then `opening …`:** the script did its part. Check
  the helper from step 1.
- **`click on a link` with `left alone`:** you held a key, or the link is in
  the box where you write messages. See `MESSAGE_BOX` in
  [Settings](#settings).
- **`left to Teams`:** the script saw the link but didn't think it was one it
  should open.
- **`running`, but nothing when you click:** Teams opened the link in a way
  the script doesn't know.

**Mac: Shortcuts says it can't find the shortcut.**
Its name must be exactly `Open Teams Link`, with the same capitals and
spaces.

**Mac: Shortcuts opens, but no link does.**
Check **Allow Running Scripts** in step 1. Also check that **Input** says
**Shortcut Input** and **Pass Input** says **to stdin**.

**Linux: nothing opens.**
Open a terminal and run
`xdg-open 'teams-open-link:default:https://example.com'`. If a website opens,
the helper works, and the problem is in the browser or the script. If not, do
step 1 again.

**Linux: a window says "No Apps available".**
Your system didn't notice the helper. Do step 1 again, then log out of your
computer and back in.

**The helper is blocked, or a switch is greyed out.**
Your company's IT team may not allow scripts like the helper. Then this script
can't open other browsers. Ask IT, or remove the script.

---

## Removing it

Delete the script from your userscript manager. Then remove the helper:

- **Mac:** delete `Open Teams Link` in the Shortcuts app.
- **Windows:** paste this into PowerShell and press **Enter**:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\TeamsOpenLink"
Remove-Item -Recurse 'HKCU:\Software\Classes\teams-open-link'
```

- **Linux:** paste this into the terminal and press **Enter**:

```sh
rm -r ~/.local/share/teams-open-link
rm ~/.local/share/applications/teams-open-link.desktop
sed -i '/teams-open-link/d' ~/.local/share/applications/mimeinfo.cache
```
