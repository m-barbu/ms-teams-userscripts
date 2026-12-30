# Fix a problem

## A link won't open

Try these first:

1. Reload Teams and click the link again. If the browser asks to open another
   app, click **Open**, not **Cancel**.
2. Check that you set up the helper: [Mac](mac.md), [Windows](windows.md) or
   [Linux](linux.md). Each guide has tips for that computer.
3. Check that the browser you picked is installed.

## Still stuck? Ask the script

The script can tell you what it's doing:

1. In [the settings](settings.md), set `LOG` to `true`. Save, and reload
   Teams.
2. Open the [console](../../../README.md#the-console), the panel where scripts
   print messages.
3. Click the link again. Look for lines that start with `[Open Links]`.

What the lines mean:

- **There's no `running` line:** the script isn't on. See the
  [main README](../../../README.md#if-something-goes-wrong).
- **`click on a link`, then `opening …`:** the script did its job. Check the
  helper.
- **`click on a link` with `left alone`:** you held a key, or the link is in a
  message you're still writing. See
  [Links in the message box](settings.md#links-in-the-message-box).
- **`left to Teams`:** the script saw the link, but didn't think it should
  open it.
- **`running`, but nothing new when you click:** Teams opened the link in a
  way the script doesn't know.

## The helper is blocked, or a switch is greyed out

On a work computer, your company's IT team may not allow helpers like this
one. Then the script can't open other browsers. Ask IT, or remove the script.
