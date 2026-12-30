# Add another browser

The script knows Safari, Google Chrome, Firefox and Microsoft Edge. You can
add more. Here we add **Brave** as an example.

You add the name in two places: the script and the helper. Spell it the same
way in both.

## 1. In the script

Add the name to `BROWSERS`, in [the settings](settings.md):

```js
const BROWSERS = ['Google Chrome', 'Firefox', 'Brave Browser'];
```

## 2. In the helper

### On a Mac

1. Open your shortcut in the Shortcuts app.
2. Find the line that starts with `"Safari"`.
3. Add `|"Brave Browser"` right after `"Microsoft Edge"`.

Use the exact name from your **Applications** folder.

### On Windows

1. Copy [`windows-install.ps1`](../sources/windows-install.ps1) into a text
   app, such as Notepad.
2. Add this line under `'Microsoft Edge'`:

   ```powershell
     'Brave Browser'  = 'brave.exe'
   ```

3. Copy it all and paste it into PowerShell, as you did when you
   [installed the helper](windows.md#install-the-helper).

The part on the right, `brave.exe`, is the browser's program file.

### On Linux

1. Copy [`linux-install.sh`](../sources/linux-install.sh) into a text editor.
2. Add this line under `"Microsoft Edge"`:

   ```sh
     "Brave Browser") open_with brave-browser com.brave.Browser ;;
   ```

3. Copy it all and paste it into the terminal, as you did when you
   [installed the helper](linux.md#install-the-helper).

After `open_with` come the names Linux may know the browser by: its command,
then its *Flatpak* name (Flatpak is one way to install apps on Linux).
