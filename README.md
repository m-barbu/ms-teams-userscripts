# Teams Local Avatars

Some people in Teams have no profile picture, just grey circles with initials.
This script lets **you** pick a picture for them. Only your browser shows
it. Nobody else sees it, and nothing in Teams changes.

Works with Teams on the web (`teams.microsoft.com` / `teams.cloud.microsoft`)
in Firefox. It does nothing to the Teams desktop app.

---

## Setup (about 10 minutes)

### 1. Install a userscript manager

A userscript manager is a browser add-on that runs small scripts on websites.
Install one of these in Firefox:

- [Violentmonkey](https://addons.mozilla.org/firefox/addon/violentmonkey/)
- [Tampermonkey](https://addons.mozilla.org/firefox/addon/tampermonkey/)

### 2. Add the script

Click the add-on's icon → **Create a new script** (or "+"). Delete whatever is
already there, paste in all of `teams-local-avatars.user.js`, and save.

### 3. Check that it works

Open Teams. The script comes with two test entries that use coloured squares
with initials. Open the browser console with **Cmd + Option + K**. You
should see:

```
[avatars] running, 2 photo(s) configured, logging: missing
```

### 4. Find the people with no picture

Leave the console open and click around Teams: chats, people's profiles,
the member list of a group. Each time Teams asks for a picture, the script
looks at the answer. If Teams had nothing (no picture), it prints:

```
[avatars] no photo: Jane Doe (12345)
    "a1b2c3d4-0000-1111-2222-333344445555": placeholder("JD", '#3f7d44'),  // Jane Doe (12345)
```

The second line is ready to copy into `PHOTOS`. The long code is the person's
ID. It never changes, even if they get renamed or someone else has the same
name. People who already have a real photo aren't printed.

Want to see everything, including people who do have a photo? Set
`const LOG = 'all';`.

### 5. Turn a photo into text

The script holds pictures as text (a "data URL") so it doesn't need to
download anything. In **Terminal**, run this with your own file path:

```sh
f="$(mktemp -t avatar)" && sips -s format jpeg -Z 128 ~/Desktop/jane.png --out "$f" >/dev/null \
  && printf 'data:image/jpeg;base64,%s' "$(base64 -i "$f" | tr -d '\n')" | pbcopy; rm -f "$f"
```

It shrinks the photo to 128 px (small and fast), converts it to text, and
**copies it to your clipboard**. Nothing gets printed; that's normal. The
temporary file goes in your private temp folder and is deleted right away.

### 6. Add it to the list

Open the script in your add-on and edit `PHOTOS` near the top:

```js
const PHOTOS = {
  'a1b2c3d4-0000-1111-2222-333344445555': 'data:image/jpeg;base64,/9j/4AAQSk...',  // ← paste here
  'Jane Doe (12345)': 'data:image/jpeg;base64,/9j/4AAQSk...',
};
```

- Use the ID or the display name from the console. **Emails don't work**:
  Teams never puts the email in a picture request, so the script never sees it.

- Upper/lower case and extra spaces don't matter.
- Every line ends with a comma.
- Delete the two `placeholder(...)` test lines when you're done.

### 7. Turn off the chatter

Set `const LOG = 'off';`, save, and reload Teams.

---

## Troubleshooting

**Nothing shows up in the console.**
Make sure the add-on is turned on and the script is enabled. Then reload the
Teams tab completely (Cmd + Shift + R).

**My picture doesn't appear.**
Check that the key is the ID copied from the console, not an email.
Set `const LOG = 'all';` and find the person's line. It shows the exact ID
Teams asks for.

**The console says `skipped "…": use a PNG, JPEG, GIF or WebP data: URL`.**
That picture isn't a plain image. SVG files can hide code, so the script
refuses them. Make the data URL with the Terminal command in step 5, which
always produces a JPEG.

**Some places show my picture, others still show initials.**
Teams caches pictures. Reload the tab. If a spot still doesn't change, Teams
might draw that avatar in a way the script can't see yet. Check the console
to find out whether a request even happened there.

**The script is huge now.**
That's the photos. Every picture is several KB of text. The `-Z 128` in the
Terminal command keeps them small. Use `-Z 64` for even smaller ones.

---

## Safety notes (work laptops)

- **Only paste lines the script printed.** It only reads picture requests that
  go to Microsoft's own servers, and it escapes everything it prints. Even so,
  if a printed line looks odd (very long, or containing brackets or code), skip it.
- **Keep your userscript manager's cloud sync off** for this script. With sync
  on, your colleagues' IDs and the photos you picked get copied to a personal
  Dropbox, Google Drive and so on.
- The script sends nothing anywhere and asks for no special permissions
  (`@grant none`). It has no auto-update URL, so it only changes when you
  edit it. Check your company's rules on browser add-ons before you install one.

---

## How it works

Every time Teams shows someone's face, it asks Microsoft's server something like:

> "Hey, send me the picture for person **a1b2c3d4-…** (Jane Doe)."

The script stands in the middle. When it hears that question, it looks in
your list. If Jane is on the list, it answers first with your picture, and
the question never goes to the server. If she's not on the list, the question
goes through as usual.

Teams asks for pictures three different ways, so the script listens in three places:

| Where              | What it is                                           |
| ------------------ | ---------------------------------------------------- |
| `fetch()`          | The modern way web pages download things             |
| `XMLHttpRequest`   | The older way, still used in some places             |
| `<img src="...">`  | Plain images on the page, which the script swaps out |

For people who aren't on your list, the script also peeks at the server's
answer. If the server says "I've got nothing for this person", the script
prints their name and ID in the console.
