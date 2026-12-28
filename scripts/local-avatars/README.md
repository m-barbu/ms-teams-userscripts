# Teams Local Avatars

In Teams, people who never uploaded a profile picture show up as a coloured
circle with their initials. This script lets you choose a picture for them.

Only you see it. The picture lives in your own browser, and nothing changes
in Teams for anyone else.

**Script:** [`teams-local-avatars.user.js`](teams-local-avatars.user.js)

First do the setup in the [main README](../../README.md#setup)
and add this script. Then follow these steps (about 5 minutes).

---

## Steps

### 1. Check that it runs

Open Teams, then open the [console](../../README.md#the-console). You should
see:

```
[avatars] running, 2 photo(s) configured
```

The 2 are examples (Jane Doe and John Smith). You'll replace them later.

### 2. Find the people you want to change

Keep the console open and click around Teams: chats, profiles, the member
list of a group. The first time Teams shows someone, the script prints their
name and a line for them:

```
[avatars] Jane Doe (12345)
    "a1b2c3d4-0000-1111-2222-333344445555": placeholder("JD", '#3f7d44'),  // Jane Doe (12345)
```

It does this for everyone, whether they have a picture or not. You choose.
For example, look for the people who show only initials in Teams, then find
their names in the console.

The long code is the person's *ID*: a label Teams gives each person. It
stays the same even if they change their name. You'll copy the second line
into the script in step 4. As it is, that line gives them a green square
with their initials.

People already on your list show up as `replaced: Jane Doe (12345)` instead.

### 3. Turn a photo into text

The script can't open files on your computer, so each picture has to be
written out as text inside the script. That text is called a *data URL*.

This step shrinks the photo to 128 pixels and turns it into text. Follow the
part for your computer.

#### On a Mac

Open **Terminal**, change `~/Desktop/jane.png` to your photo, and run:

```sh
d="$(mktemp -d)" &&
sips -s format jpeg -Z 128 ~/Desktop/jane.png --out "$d/avatar.jpg" >/dev/null &&
printf 'data:image/jpeg;base64,%s' "$(base64 -i "$d/avatar.jpg" | tr -d '\n')" | pbcopy;
rm -f "$d/avatar.jpg"; rmdir "$d"
```

Paste all four lines at once. The text is now on your clipboard, ready to
paste. It doesn't print anything, and that's normal. If something goes wrong
(for example, the photo isn't where you said), it shows an error instead.

#### On Windows

First copy where your photo is: hold **Shift**, right-click the photo, and
choose **Copy as path**. In the text below, paste it in place of
`"C:\Users\you\Desktop\jane.png"`. The quotes are already part of it.

Then click **Start**, type `PowerShell`, open **Windows PowerShell**, and run:

```powershell
$file = "C:\Users\you\Desktop\jane.png"
Add-Type -AssemblyName System.Drawing
$photo = [System.Drawing.Image]::FromFile($file)
$scale = 128 / [Math]::Max($photo.Width, $photo.Height)
$small = New-Object System.Drawing.Bitmap($photo, [int]($photo.Width * $scale), [int]($photo.Height * $scale))
$jpeg = New-Object System.IO.MemoryStream
$small.Save($jpeg, [System.Drawing.Imaging.ImageFormat]::Jpeg)
Set-Clipboard ('data:image/jpeg;base64,' + [Convert]::ToBase64String($jpeg.ToArray()))
$photo.Dispose()
```

Paste all the lines at once. The text is now on your clipboard, ready to
paste. If you see an error in red, check the photo's name and try again.

#### On Linux

Install **ImageMagick**, a free tool for pictures, from your system's app
store or package manager. Open your *terminal*, the app for typing commands,
type `bash` and press **Enter**. Then change `~/Desktop/jane.png` to your
photo, and run:

```sh
d="$(mktemp -d)" &&
"$(command -v magick || echo convert)" ~/Desktop/jane.png -resize 128x128 "$d/avatar.jpg" &&
printf 'data:image/jpeg;base64,%s' "$(base64 -w 0 "$d/avatar.jpg")" > ~/avatar.txt;
rm -f "$d/avatar.jpg"; rmdir "$d"
```

Paste all four lines at once. The text is now in a file called `avatar.txt`
in your home folder. Open it, copy everything, and delete the file when you're
done.

### 4. Add people to the list

Open the script in the add-on (click its icon, then the script's name).
Near the top is the `PHOTOS` list. Each line is one person:

```js
const PHOTOS = {
  'a1b2c3d4-0000-1111-2222-333344445555': 'data:image/jpeg;base64,/9j/4AAQSk...',
  'Jane Doe (12345)': placeholder('JD', '#3f7d44'),
};
```

- **Left side:** the ID from the console (best), or the person's name.
  Emails don't work, because Teams never uses them to fetch pictures.
- **Right side:** paste the text from step 3 between the quotes. Or use
  `placeholder('JD', '#3f7d44')` for coloured initials. `#3f7d44` is a colour
  code; search the web for "color picker" to find others.
- Capital letters and extra spaces in names don't matter.
- Single `'` and double `"` quotes both work.
- Every line ends with a comma.
- Delete the Jane Doe and John Smith examples.

Save, then reload Teams.

### 5. Turn off the messages

When your list is done, change `const LOG = true;` to `const LOG = false;`,
save, and reload Teams. To add more people later, set it back to `true`.

---

## If something goes wrong

**Nothing appears in the console.**
Check that `LOG` is `true`, then try the tips in the
[main README](../../README.md#if-something-goes-wrong).

**My picture doesn't show up.**
Check that the left side is the ID from the console, not an email. If the
console says `replaced:` for that person, the script did its part (see the
next problem). If it prints their normal line instead, the left side doesn't
match: copy the ID from that line.

**The console says `skipped "…": use a PNG, JPEG, GIF or WebP picture`.**
That entry isn't a normal photo. SVG files, for example, can hide code, so
the script won't use them. Make the text with the command in step 3 instead.

**Some places show my picture, others still show initials.**
Teams keeps copies of pictures it already loaded. Reload the page. If a spot
still doesn't change, Teams draws that picture in a way the script can't see.

**The script got really long.**
That's the photos: each one is a few thousand characters of text. Use
`64` instead of `128` in step 3 to make them smaller.

---

## How it works

To show someone's face, Teams asks Microsoft's servers something like:

> "Send me the picture for person **a1b2c3d4-…** (Jane Doe)."

The script listens for that question. If Jane is on your list, it answers
straight away with your picture, and the question never reaches Microsoft.
If she isn't, the question goes through as usual, and the script prints her
name and ID in the console so you can add her.

Teams asks for pictures in three different ways, so the script listens in
three places:

| Where            | What it is                                            |
| ---------------- | ----------------------------------------------------- |
| `fetch()`        | the usual way websites download things                |
| `XMLHttpRequest` | an older way, still used in some places               |
| `<img>`          | pictures already on the page, which it swaps directly |
