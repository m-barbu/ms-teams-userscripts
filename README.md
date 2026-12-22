# Teams Local Avatars

Some people in Teams have no profile picture, just grey circles with initials.
This script lets **you** pick a picture for them. Only your browser shows
it. Nobody else sees it, and nothing in Teams changes.

Works with Teams on the web (`teams.microsoft.com` / `teams.cloud.microsoft`)
in Firefox. It does nothing to the Teams desktop app.

---

## How it works

Every time Teams shows someone's face, it asks Microsoft's server something like:

> "Hey, send me the picture for **jane.doe@contoso.com**."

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
[avatars] running, 2 photo(s) configured
```

### 4. Find out what Teams calls each person

Leave the console open and click around Teams: chats, people's profiles,
the member list of a group. The script prints a line for everyone whose
picture Teams asks for:

```
[avatars] no photo for: "a1b2c3d4-...-9f00" or "jane doe"
```

Any of the names in quotes will work as a key. A display name like
`"jane doe"` is easiest to read. The long ID (a GUID) never changes, even if
the person is renamed or two people share a name.

### 5. Turn a photo into text

The script holds pictures as text (a "data URL") so it doesn't need to
download anything. In **Terminal**, run this with your own file path:

```sh
sips -s format jpeg -Z 128 ~/Desktop/jane.png --out /tmp/avatar.jpg >/dev/null \
  && printf 'data:image/jpeg;base64,%s' "$(base64 -i /tmp/avatar.jpg | tr -d '\n')" | pbcopy
```

It shrinks the photo to 128 px (small and fast), converts it to text, and
**copies it to your clipboard**. Nothing gets printed; that's normal.

### 6. Add it to the list

Open the script in your add-on and edit `PHOTOS` near the top:

```js
const PHOTOS = {
  'Jane Doe':             'data:image/jpeg;base64,/9j/4AAQSk...',  // ← paste here
  'john.smith@contoso.com': 'data:image/jpeg;base64,/9j/4AAQSk...',
  'a1b2c3d4-0000-1111-2222-333344445555': 'data:image/jpeg;base64,...',
};
```

- Upper/lower case and extra spaces don't matter.
- Every line ends with a comma.
- Delete the two `placeholder(...)` test lines when you're done.

### 7. Turn off the chatter

Set `const DEBUG = false;`, save, and reload Teams.

---

## Troubleshooting

**Nothing shows up in the console.**
Make sure the add-on is turned on and the script is enabled. Then reload the
Teams tab completely (Cmd + Shift + R).

**I see "no photo for" lines but my picture still doesn't appear.**
Copy one of the quoted names from that exact line into `PHOTOS`. Teams
sometimes uses a different name in different places, like an email in
one spot and an ID in another. You can add the same picture under more than
one key.

**Some places show my picture, others still show initials.**
Teams caches pictures. Reload the tab. If a spot still doesn't change, Teams
might draw that avatar in a way the script can't see yet. Check the console
to find out whether a request even happened there.

**The script is huge now.**
That's the photos. Every picture is several KB of text. The `-Z 128` in the
Terminal command keeps them small. Use `-Z 64` for even smaller ones.
