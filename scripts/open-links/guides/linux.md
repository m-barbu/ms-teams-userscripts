# Set up the helper on Linux

You'll use the *terminal*, an app for typing commands. You don't need `sudo`
(administrator rights).

## Install the helper

1. Open [`linux-install.sh`](../sources/linux-install.sh) and copy everything
   in it.
2. Open your terminal, type `bash` and press **Enter**.
3. Paste the text and press **Enter**.
4. Close the terminal.

This saves the helper in your own user folder and tells Linux when to use it.

## Try it

1. Reload Teams and click a link in a chat.
2. Your browser asks if Teams may open another app, called **xdg-open** or
   **Teams Open Link**. Tick **Always allow**, then click **Open**.

The link opens in your default browser. To change which one that is, look in
**Settings** → **Default Applications** (or **Default Apps**).

Next: [pick a mode](settings.md#pick-a-mode).

## If it doesn't work

**Nothing opens.**
Test the helper on its own. Open a terminal and run this:

```sh
xdg-open 'teams-open-link:default:https://example.com'
```

- **A website opens:** the helper works. The problem is in the browser or the
  script, so see [Fix a problem](problems.md).
- **Nothing opens:** install the helper again.

**A window says "No Apps available".**
Your computer didn't notice the helper. Install it again, then log out of your
computer and back in.

## Remove the helper

Do the install steps again, but copy
[`linux-remove.sh`](../sources/linux-remove.sh) this time.
