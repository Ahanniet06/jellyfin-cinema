# Jellyfin Cinema

Netflix-inspired theme for native Jellyfin Web playback controls. Adds a local stylesheet link to HTML; no client JavaScript, second overlay, duplicate buttons, playback hooks or changes to original web files.

Version 2.0.3: stable title and time-label layout, no thumb scaling, track-only animation, actual seek test while expanded and failure screenshots. Version 2.0.2: browser-compatible alignment assertions, with actual title geometry still checked. Version 2.0.1: symmetric circular rewind and forward icons, with no change to the configured native seek intervals. Version 2.0.0: upper-left desktop title within native OSD, expanding red timeline with unchanged seek hit area, larger primary controls, compact mobile layout, and SVG masks for additional native icon states. Real-player screenshots are exported by CI. Keeps native control order, visibility, keyboard shortcuts and media logic. Unknown OSD structure or unsupported :has selector falls back to original styling. Not an exact Netflix replica.

Install after successful CI publication using https://raw.githubusercontent.com/Ahanniet06/jellyfin-cinema/main/manifest.json. Disable/uninstall and restart to remove.

CI builds the plugin, generates a real H.264/AAC test movie, scans it into Jellyfin 12.4, and verifies playback, pause, seek, unchanged video and button identities, responsive layout and fullscreen where available in Chromium. WebKit stylesheet loading is also tested. Physical iOS/Android, native clients, subtitle/audio changes, forced transcoding and simultaneous use with ElegantFin, Featured and Top 10 remain unverified. Versions 1.0.0 and 1.1.0 passed CI; version 2.0.3 must pass the new real-player visual and functional checks before publication. Publication only after tests pass.

## Plugin artwork (2.0.4.0)

Uniflix suite artwork is built from `src/plugin.svg`, rendered to a 900×600 PNG, included in the ZIP and advertised by the repository manifest's `imageUrl`. The plugin's GUID and functionality are unchanged.
