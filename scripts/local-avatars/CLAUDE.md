# Notes for Teams Local Avatars

## Security rules

- Only treat `https` requests to Microsoft hosts as avatars (`MICROSOFT`),
  and only accept IDs that are a GUID or a well-formed email.
- `PHOTOS` accepts only raster `data:` URLs and `placeholder()` entries.
  SVG and other types can carry scripts that would run as Teams.

## Testing

- Stub `fetch`, `XMLHttpRequest`, `MutationObserver` and `document`, then
  feed the script picture URLs.

## How Teams behaves

- For people without a photo, Teams answers 200 with a 64×64 JPEG of their
  initials, not a 404. So the script can't tell from the answer who has a
  real photo.
- Decided 2026-12-22: no automatic "has a photo?" detection. The script logs
  every person once, as soon as Teams asks for their picture, and the user
  picks who to add. `LOG` is just `true`/`false`. (Counting colours worked,
  with initials pictures at 32–39 colours against 91–301 for photos, but was
  dropped as more machinery than the job needs.)
- In practice Teams loads avatars through `<img>` tags, with the
  `displayname` query parameter in lowercase.
