# Teams Open Links: remove the helper from Linux.
rm -r ~/.local/share/teams-open-link
rm ~/.local/share/applications/teams-open-link.desktop
sed -i '/teams-open-link/d' ~/.local/share/applications/mimeinfo.cache
