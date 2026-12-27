# Changelog

All notable changes to **LocalBot** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.2.1] - 2026-12-27

### Changed
- Updated `.github/workflows/release.yml` to extract release notes directly from `CHANGELOG.md` instead of auto-generating commit links.

## [2.2.0] - 2026-12-27

### Added
- **Reaction Roles System:**
  - Added `src/bot/events/messageReactionAdd.js` and `src/bot/events/messageReactionRemove.js` to assign and remove roles automatically when users react/unreact, filtered by per-server `reactionRoles.enabled` state.
  - Added `src/bot/utils/reactionRoleStore.js` to persist created panels locally inside `src/reactionRoles.json`.
  - Enabled `GuildMessageReactions` intent plus `Partials.Message` and `Partials.Reaction` in `src/bot/client.js`.
  - Added REST endpoints in `src/dashboard/server.js`: `GET /api/guilds/:guildId/channels/:channelId/webhooks` (auto-detection), `GET /api/reaction-roles`, `POST /api/reaction-roles`, and `DELETE /api/reaction-roles/:messageId`.
- **Dashboard Reaction Roles UI:**
  - Added the **Reaction Roles** module card in `src/dashboard/public/modules/server.js` and its dedicated tab inside `#view-settings-welcome`.
  - Added `src/dashboard/public/js/reaction-roles.js` supporting **Bot** or **Webhook** sending modes (with automatic webhook detection), **Embed** or **normal message** formats, live Discord preview, dynamic emoji-to-role rows, and active panels management.
  - Connected `cardReactionRolesToggle` and `reactionRolesEnabled` in `src/dashboard/public/js/state.js` and `src/dashboard/public/js/config.js` for persistent per-server config saving.

### Changed
- Replaced native `<select>` dropdowns in Reaction Roles with the existing custom glassmorphism `.channel-dropdown` component for channel and webhook selection.
- Added dedicated `.rr-field-grid` (`1fr 1fr`, stacking on narrow screens) and `.rr-segmented` control styles in `src/dashboard/public/style.css` without altering the global `.field-grid` layout used by the Welcome Card color picker.
- Updated `README.md` with v2.2.0 features, the updated 20-event project structure, and roadmap progress.

---

## [2.1.0] - 2026-12-27

### Added
- **Complete Logs & Events System:**
  - Added 16 new modular Discord event handlers under `src/bot/events/`: `channelCreate.js`, `channelDelete.js`, `channelUpdate.js`, `guildBanAdd.js`, `guildBanRemove.js`, `guildMemberUpdate.js`, `inviteCreate.js`, `inviteDelete.js`, `messageDelete.js`, `messageDeleteBulk.js`, `messageUpdate.js`, `roleCreate.js`, `roleDelete.js`, `roleUpdate.js`, `userUpdate.js`, and `voiceStateUpdate.js`.
  - Added `src/bot/utils/logStore.js` to persist up to 300 events per server inside `src/logs.json`.
  - Added `src/bot/utils/sendLog.js` to dispatch log embeds to Discord channels, translate static embed strings via `src/bot/utils/i18n.js`, and archive entries with isolated `try/catch` blocks so translation errors never block saving.
  - Added `GET /api/logs` and `DELETE /api/logs` endpoints in `src/dashboard/server.js`.
- **Dashboard Log Viewer:**
  - Added `src/dashboard/public/js/log-viewer.js` with real-time search, category filter pills (`all`, `messages`, `members`, `moderation`, `voice`, `server`), manual refresh, and clear-logs confirmation.
  - Added automatic polling every 3 seconds when the **Log Viewer** tab is active (with signature checking to avoid unnecessary DOM redraws).
  - Added a 6th **Log Viewer** card in `src/dashboard/public/modules/logs.js` with a custom `Apri` button label.
- **Custom Card Button Labels:** Updated `src/dashboard/public/modules/registry.js` to support an optional `buttonLabel` property (defaults to `Impostazioni`).
- **Modular Dashboard Frontend:** Split dashboard logic into dedicated modules under `src/dashboard/public/js/` (`color-picker.js`, `config.js`, `i18n-engine.js`, `log-viewer.js`, `preview.js`, `server-data.js`, `state.js`, `status.js`, `ui.js`) and `src/dashboard/public/modules/` (`logs.js`, `moderation.js`, `registry.js`, `server.js`, `utility.js`).

### Changed
- **Performance Optimizations:** Refined `src/dashboard/public/style.css` (capped `backdrop-filter`, removed fixed `will-change` and `transition: all`, added CSS containment) and added DOM caching in `src/dashboard/public/js/status.js` to keep the dashboard smooth even without hardware acceleration.
- **Translation Protection:** Added `data-no-translate` attributes to dynamic server names, roles, and log content to prevent automatic translation from altering proper names.
- Updated `README.md` with v2.1.0 features, the full project tree, and updated roadmap progress.

### Fixed
- Fixed **Log Viewer** showing *"Seleziona un server per visualizzare i log."* on first open by triggering `loadLogs()` after `loadGuilds()` resolves in `src/dashboard/public/js/server-data.js` and observing tab visibility changes with a `MutationObserver` in `src/dashboard/public/js/log-viewer.js`.
- Fixed the `Log Viewer` tab button placement inside `#view-settings-logs` and protected `#guildCurrentLabel` from auto-translation.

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