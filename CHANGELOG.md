# Changelog

All notable changes to **LocalBot** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.0.0] - 2026-12-25

### Added
- **Per-Server Configuration:** Settings are now stored per server (`guildId`) inside `src/config.json`, paired with a custom glassmorphism server selector in the top bar.
- **Bot Controls & Invite:** Added quick actions in the Overview page to **Pause/Resume**, **Restart**, **Shutdown**, and generate an **Invite** link for the bot directly from the dashboard.
- **Automated Event Loader:** Dynamically loads event handlers from `src/bot/events/` (`guildMemberAdd.js`, `guildMemberRemove.js`) on startup with console logging.
- **Independent Welcome DM Module:** Added a dedicated *Private Messages (DM)* card and tab so welcome DMs can be enabled and customized independently of public server welcome messages.
- **Auto-Role System:**
  - Automatically assign one or more roles to new members on join.
  - Added `GET /api/guilds/:guildId/roles` endpoint to fetch server roles dynamically.
  - Built custom glassmorphism role chips with automatic Discord role-hierarchy validation (disables roles positioned above the bot).
  - Added an **Ignore Bots** toggle.
- **Live Discord Preview:** Real-time preview of the welcome message (with variable parsing) and welcome card directly inside the dashboard.
- **Custom Color Picker:** Glassmorphism HSV color picker with hue slider, quick presets, and HEX input for Welcome Card accents.
- **Windows Scripts:** Added `setup.bat` and `start.bat` for quick installation and launching.

### Changed
- Refactored join/leave event logic out of `src/bot/client.js` into modular files under `src/bot/events/`.
- Reorganized the **Server Management** section into four independent cards: *Welcome (Join)*, *Goodbye (Leave)*, *Private Messages (DM)*, and *Auto-Role*.
- Updated `/api/config` (`GET` and `POST`) in `src/dashboard/server.js` to support per-server `guildId`, `dm`, and `autoRole` sections.
- Updated `README.md` with v2.0.0 features, GitHub alert blocks (`[!WARNING]`, `[!IMPORTANT]`), updated project structure, and an expanded roadmap.

### Removed
- Removed the **Goodbye DM** option, since Discord prevents bots from sending direct messages to users who have left and no longer share any mutual server with the bot.

### Fixed
- Added dedicated `try/catch` handling and clear console warnings for DM and Auto-Role errors so a failed DM or missing role permission no longer blocks public welcome messages.
- Replaced default browser checkboxes in the Auto-Role selector with styled glassmorphism role chips.
- Removed a redundant `loadConfig()` call during initial dashboard startup in `src/dashboard/public/app.js`.
- Added HTTP error feedback when fetching server roles fails instead of leaving the placeholder text stuck on screen.

---

## [1.0.0]

### Added
- Initial release of **LocalBot** with a local glassmorphism web dashboard (`127.0.0.1`).
- Real-time bot status monitor (Online/Offline, connected servers, WebSocket ping, and bot tag).
- Sidebar navigation with pre-configured categories (*Overview*, *Server Management*, *Moderation*, *Logs & Events*, *Utility*).
- Basic Welcome & Goodbye system with customizable text variables (`{user}`, `{username}`, `{server}`, `{count}`).
- Graphic Welcome Cards generated with `@napi-rs/canvas` (circular avatar, custom title, and accent color).
- Automatic multi-language translation across 7 languages (`IT`, `EN`, `ZH`, `RU`, `FR`, `ES`, `DE`) cached in `src/dashboard/public/i18n.js`.