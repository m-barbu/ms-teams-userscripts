# Teams Open Links: set up the helper on Linux.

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
