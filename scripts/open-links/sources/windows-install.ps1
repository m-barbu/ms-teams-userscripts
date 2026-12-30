# Teams Open Links: set up the helper on Windows.

# Save the helper in your own user folder.
$folder = "$env:LOCALAPPDATA\TeamsOpenLink"
$helper = "$folder\open-link.ps1"
New-Item -ItemType Directory -Force $folder | Out-Null
@'
param([string]$Address)

# Only use the browsers in this list.
$browsers = @{
  'Google Chrome'  = 'chrome.exe'
  'Firefox'        = 'firefox.exe'
  'Microsoft Edge' = 'msedge.exe'
}

# Only open websites, not files or other apps.
if ($Address -notmatch '^teams-open-link:([^:]+):(https?://[^\s"]+)\z') { exit 1 }
$browser = [uri]::UnescapeDataString($Matches[1])
$link = $Matches[2]

if ($browser -eq 'default') { Start-Process $link }
elseif ($browsers.ContainsKey($browser)) { Start-Process $browsers[$browser] -ArgumentList $link }
else { exit 1 }
'@ | Set-Content $helper

# Tell Windows to use the helper for addresses starting with "teams-open-link:".
$key = 'HKCU:\Software\Classes\teams-open-link'
$powershell = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$command = '"{0}" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "{1}" "%1"' -f $powershell, $helper
New-Item -Force "$key\shell\open\command" | Out-Null
Set-ItemProperty $key '(default)' 'URL:Teams Open Link'
Set-ItemProperty $key 'URL Protocol' ''
Set-ItemProperty "$key\shell\open\command" '(default)' $command
