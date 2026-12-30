# Set up the helper on Windows

You'll use **PowerShell**, an app for typing commands. It comes with Windows.
You don't need to be an administrator (the person in charge of the computer).

## Install the helper

1. Open [`windows-install.ps1`](../sources/windows-install.ps1) and copy
   everything in it.
2. Click **Start**, type `PowerShell`, and open **Windows PowerShell**.
3. Paste the text and press **Enter**. If PowerShell warns that you're pasting
   several lines, click **Paste anyway**.
4. Close PowerShell.

This saves the helper in your own user folder and tells Windows when to use
it.

## Try it

1. Reload Teams and click a link in a chat.
2. Your browser asks if Teams may open another app, usually called **Windows
   PowerShell**. Tick **Always allow**, then click **Open**.

The link opens in your default browser. To change which one that is, go to
**Settings** → **Apps** → **Default apps**.

Next: [pick a mode](settings.md#pick-a-mode).

## Good to know

- A PowerShell window may flash when a link opens. That's normal.
- Very long links (about 2000 characters) open in the browser Teams runs in.
  Edge and Chrome can't pass them on.

## If it doesn't work

See [Fix a problem](problems.md).

## Remove the helper

Do the install steps again, but copy
[`windows-remove.ps1`](../sources/windows-remove.ps1) this time.
