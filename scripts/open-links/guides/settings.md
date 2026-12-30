# Settings

The settings are at the top of the script. To change one:

1. Click your userscript manager's icon (usually Tampermonkey), then **Teams
   Open Links**.
2. Change the word between the quotes. Keep the quotes!
3. Save, and reload Teams.

## Pick a mode

`MODE` decides where links open:

- `'default'`: in your default browser.
- `'ask'`: a popup asks you each time.
- `'preferred'`: always in one browser. Put its name in `PREFERRED`, like
  this:

```js
const MODE = 'preferred';
const PREFERRED = 'Firefox';
```

## Links in the message box

You can also click links in a message you're still writing. But there, a click
also moves the text cursor, so you can fix a typo. `MESSAGE_BOX` decides which
click the script acts on:

- `'never'`: none. The script leaves those links alone.
- `'key'`: a click while you hold **Cmd** (Mac) or **Ctrl** (Windows and
  Linux). A normal click only moves the cursor.
- `'click'`: a normal click.

`MODE` still decides where the link opens.

Be a bit careful here: these links may skip *Safe Links*, Microsoft's check
for dangerous websites. Only open ones you trust.

## The other settings

- **`BROWSERS`:** the browsers the popup shows. Delete the ones you don't
  have. Safari only shows up on a Mac. Missing one?
  [Add another browser](add-a-browser.md).
- **`KEEP_IN_TEAMS`:** websites whose links always stay in Teams, such as
  meeting invites.
- **`SHORTCUT`:** only for a Mac. Change it if you gave your shortcut another
  name.
- **`LOG`:** change `false` to `true` (no quotes) to see what the script does.
  It helps when you [fix a problem](problems.md).
