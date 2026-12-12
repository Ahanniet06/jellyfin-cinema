# Jellyfin Cinema

Netflix-inspired theme for native Jellyfin Web playback controls. Adds a local stylesheet link to HTML; no client JavaScript, second overlay, duplicate buttons, playback hooks or changes to original web files.

Version 1.1.0: thicker red native progress bar, SVG masks on recognized native icon states, centered title, stronger dark gradient, desktop spacing and subtle button feedback. Real-player screenshots are exported by CI. Keeps native control order, visibility, keyboard shortcuts and media logic. Unknown OSD structure or unsupported :has selector falls back to original styling. Not an exact Netflix replica.

Install after successful CI publication using https://raw.githubusercontent.com/Ahanniet06/jellyfin-cinema/main/manifest.json. Disable/uninstall and restart to remove.

CI builds the plugin, generates a real H.264/AAC test movie, scans it into Jellyfin 12.4, and verifies playback, pause, seek, unchanged video and button identities, responsive layout and fullscreen where available in Chromium. WebKit stylesheet loading is also tested. Physical iOS/Android, native clients, subtitle/audio changes, forced transcoding and simultaneous use with ElegantFin, Featured and Top 10 remain unverified. Version 1.0.0 passed CI; version 1.1.0 must pass the new real-player visual and functional checks before publication. Publication only after tests pass.
