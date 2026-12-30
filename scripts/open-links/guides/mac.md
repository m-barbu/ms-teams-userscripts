# Set up the helper on a Mac

On a Mac, the helper is a *shortcut*: a small task you make in the
**Shortcuts** app. That app is already on your Mac.

## Make the shortcut

1. Open the **Shortcuts** app.
2. In the menu bar at the top of the screen, click **Shortcuts** →
   **Settings** → **Advanced**. Switch on **Allow Running Scripts**.
3. Click **+** to make a new shortcut. Name it exactly `Open Teams Link`.
4. Search for the action **Run Shell Script** and add it.
5. Delete the text inside it.
6. Open [`mac-shortcut.sh`](../sources/mac-shortcut.sh), copy everything, and
   paste it there.
7. Set these options:
   - **Shell:** `zsh`
   - **Input:** **Shortcut Input**
   - **Pass Input:** **to stdin**
   - **Run as Administrator:** off

## Try it

1. Reload Teams and click a link in a chat.
2. Your browser asks if Teams may open **Shortcuts**. Tick **Always allow**,
   then click **Open**.
3. Your Mac may also ask if the shortcut can run the script. Click **Allow**
   or **Always Allow**.

The link opens in your default browser. To change which one that is, go to
**System Settings** → **Desktop & Dock** → **Default web browser**.

Next: [pick a mode](settings.md#pick-a-mode).

## If it doesn't work

**Shortcuts says it can't find the shortcut.**
Check its name. It must be exactly `Open Teams Link`, with the same capitals
and spaces.

**Shortcuts opens, but no link does.**
Check **Allow Running Scripts** (step 2) and the options in step 7.

**Something else?** See [Fix a problem](problems.md).

## Remove the helper

Delete `Open Teams Link` in the Shortcuts app.
