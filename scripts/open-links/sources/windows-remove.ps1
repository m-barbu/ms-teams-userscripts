# Teams Open Links: remove the helper from Windows.
Remove-Item -Recurse "$env:LOCALAPPDATA\TeamsOpenLink"
Remove-Item -Recurse 'HKCU:\Software\Classes\teams-open-link'
