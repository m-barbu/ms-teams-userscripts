# The script sends one line: the browser, a space, then the link.
input=$(cat)
browser=${input% *}
link=${input##* }

# Only open websites, not files or other apps.
case "$link" in
  http://*|https://*) ;;
  *) echo "Not a web link" >&2; exit 1 ;;
esac

# Only use the browsers in this list.
case "$browser" in
  "default") open "$link" ;;
  "Safari"|"Google Chrome"|"Firefox"|"Microsoft Edge") open -a "$browser" "$link" ;;
  *) echo "Unknown browser: $browser" >&2; exit 1 ;;
esac
