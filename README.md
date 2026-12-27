# LocalBot — Discord.js Bot & Local Web Dashboard

A modular **Discord.js** bot paired with a modern, lightweight **local web dashboard** (glassmorphism UI, zero login required for local use) featuring real-time status monitoring, per-server configuration, customizable Welcome/Goodbye messages with graphic Welcome Cards, independent Welcome DMs, Auto-Roles, **Reaction Roles**, a full **Logs & Events** suite with an auto-updating **Log Viewer**, and automatic multi-language support.

> [!WARNING]
> **Local Use Only:** This dashboard binds strictly to `127.0.0.1` and has no authentication by design. Do **not** expose it directly to the public internet without adding authentication (e.g., Discord OAuth2) and HTTPS.

---

## Features (v2.2.0)

- **Modern Local Dashboard:** Clean sidebar navigation with modular categories (*Overview*, *Server Management*, *Moderation*, *Logs & Events*, *Utility*), optimized glassmorphism styling (smooth even without hardware acceleration), custom dropdowns, and hover transitions.
- **Per-Server Configuration:** Custom glassmorphism server selector allowing independent settings for every server the bot is in, stored inside `src/config.json` mapped by `guildId`.
- **Real-Time Bot Monitor & Controls:** Live status (Online / Paused / Offline), connected servers count, WebSocket ping, and bot tag, plus quick actions to **Pause/Resume**, **Restart**, **Shutdown**, or **Invite** the bot directly from the dashboard.
- **Automated Event Loader:** Dynamically loads all 20 event files from `src/bot/events/` on startup with clear console success/failure logging.
- **Welcome & Goodbye System:**
  - Enable/disable Join and Leave events independently straight from the dashboard.
  - Customizable messages supporting dynamic variables: `{user}`, `{username}`, `{server}`, `{count}`.
  - Changes apply immediately without restarting the bot.
- **Graphic Welcome Cards & Live Preview:**
  - Automatically generates a PNG welcome card featuring the user's circular avatar, custom title, and accent color (powered by `@napi-rs/canvas`).
  - Custom glassmorphism **color picker** with presets and HEX input.
  - **Real-time Discord preview** showing exactly how the message and card will look before saving.
- **Independent Welcome DMs:** Dedicated *Private Messages (DM)* module allowing you to send an automated welcome DM when a member joins, completely independent of whether the public server welcome message is enabled.
- **Auto-Role System:** Automatically assign one or more roles to new members on join. Features custom glassmorphism role chips, automatic Discord role-hierarchy checks, and an option to ignore bots.
- **Reaction Roles System:**
  - Create and manage reaction role panels directly from the dashboard, persisted in `src/reactionRoles.json`.
  - Send panels as the **Bot** or via an existing channel **Webhook** (auto-detected).
  - Supports **Embed** (custom title, color, description, footer) or **normal message** formats with a **live Discord preview**.
  - Custom glassmorphism channel/webhook dropdowns, `.rr-segmented` mode selector, and toggleable per-server module state.
- **Logs & Events Suite:**
  - 5 configurable log categories: **Messages**, **Members**, **Moderation**, **Voice**, and **Server & Channels**.
  - Stores up to 300 events per server locally in `src/logs.json` via `src/bot/utils/logStore.js`.
  - Built-in **Log Viewer** with real-time search, category filter pills, automatic 3-second polling while open, manual refresh, and clear-logs action.
- **Auto-Translation (7 Languages):** Built-in language switcher with real country flags (`IT`, `EN`, `ZH`, `RU`, `FR`, `ES`, `DE`). Selecting a new language automatically translates the interface and static log labels via the local backend and caches the result inside `src/dashboard/public/i18n.js` for instant future loads. Dynamic data (server names, roles, usernames, log content) is protected with `data-no-translate`.

---

## Tech Stack

- **Bot:** [discord.js](https://discord.js.org/) (v14)
- **Image Generation:** [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas)
- **Backend Dashboard:** [Express](https://expressjs.com/) + `dotenv`
- **Frontend:** Vanilla HTML5, CSS3 (Glassmorphism), modular JavaScript, Font Awesome 6 & `Plus Jakarta Sans` font

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/Freeky-del/local-discord-bot.git
cd local-discord-bot
```

### 2. Install dependencies
On Windows, you can simply run `setup.bat`, or install manually:
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory (use `.env.example` as a template):
```env
DISCORD_TOKEN=your_discord_bot_token_here
PORT=3000
```

> [!IMPORTANT]
> - Make sure **Server Members Intent** and **Message Content Intent** are enabled in the [Discord Developer Portal](https://discord.com/developers/applications) under **Bot → Privileged Gateway Intents**, otherwise join/leave and message log events will not fire properly.
> - For **Auto-Role** and **Reaction Roles** to work, the bot needs the **Manage Roles** permission and its role must be positioned **above** the roles you want to assign. To auto-detect and send via channel webhooks, **Manage Webhooks** is also required.

### 4. Run the bot & dashboard
On Windows, double-click **`start.bat`**, or run manually:
```bash
node index.js
```
Open your browser and go to **`[http://127.0.0.1:3000](http://127.0.0.1:3000)`**.

---

## Project Structure

```text
local-discord-bot/
├── .dashboard_opened           # (Local) Tracks first dashboard launch
├── .env                        # (Ignored by Git) Discord token & port
├── .env.example                # Environment variables template
├── .github/
│   └── workflows/
│       └── release.yml         # Auto-creates GitHub Releases on version tags
├── .gitignore
├── CHANGELOG.md
├── index.js                    # Entry point (starts dashboard + bot)
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
├── setup.bat                   # Windows dependency installer
├── start.bat                   # Windows launcher
└── src/
    ├── config.json             # Per-server bot settings (updated live via dashboard)
    ├── logs.json               # Local per-server log archive (auto-generated, max 300/server)
    ├── reactionRoles.json      # Local reaction role panels store (auto-generated)
    ├── bot/
    │   ├── client.js           # Discord client & automated event loader
    │   ├── events/
    │   │   ├── channelCreate.js
    │   │   ├── channelDelete.js
    │   │   ├── channelUpdate.js
    │   │   ├── guildBanAdd.js
    │   │   ├── guildBanRemove.js
    │   │   ├── guildMemberAdd.js
    │   │   ├── guildMemberRemove.js
    │   │   ├── guildMemberUpdate.js
    │   │   ├── inviteCreate.js
    │   │   ├── inviteDelete.js
    │   │   ├── messageDelete.js
    │   │   ├── messageDeleteBulk.js
    │   │   ├── messageReactionAdd.js
    │   │   ├── messageReactionRemove.js
    │   │   ├── messageUpdate.js
    │   │   ├── roleCreate.js
    │   │   ├── roleDelete.js
    │   │   ├── roleUpdate.js
    │   │   ├── userUpdate.js
    │   │   └── voiceStateUpdate.js
    │   └── utils/
    │       ├── i18n.js              # Shared translation helper & cache writer
    │       ├── logStore.js          # JSON log persistence (add/get/clear)
    │       ├── reactionRoleStore.js # JSON reaction role panels store
    │       ├── sendLog.js           # Log embed dispatcher & isolated translation
    │       └── welcomeCard.js       # @napi-rs/canvas welcome card generator
    └── dashboard/
        ├── server.js           # Express local server & REST API (/api/config, /api/logs, /api/reaction-roles, /api/translate)
        └── public/
            ├── app.js          # Dashboard bootstrap & polling loop
            ├── i18n.js         # Auto-generated translation cache
            ├── index.html
            ├── style.css       # Optimized glassmorphism stylesheet
            ├── js/
            │   ├── color-picker.js
            │   ├── config.js
            │   ├── i18n-engine.js
            │   ├── log-viewer.js
            │   ├── preview.js
            │   ├── reaction-roles.js
            │   ├── server-data.js
            │   ├── state.js
            │   ├── status.js
            │   └── ui.js
            └── modules/
                ├── logs.js
                ├── moderation.js
                ├── registry.js
                ├── server.js
                └── utility.js
```

---

## Roadmap

### Completed (v2.2.0)
- [x] Real-time status overview dashboard & quick bot controls (Pause / Restart / Shutdown / Invite)
- [x] Per-server configuration with custom glassmorphism server selector
- [x] Automated event loader with terminal success/failure logging (20 events)
- [x] Welcome & Goodbye system with circular avatar cards, custom color picker & live Discord preview
- [x] Independent Welcome DM module
- [x] Auto-Role system with multi-role glassmorphism chips & hierarchy checks
- [x] Reaction Roles system (Bot/Webhook auto-detection, Embed/normal format, live preview & panel management)
- [x] Automatic multi-language translation with local caching (7 languages)
- [x] Message logs (deleted, bulk-deleted & edited messages)
- [x] Member logs (joins, leaves, nickname changes, role updates, avatar changes)
- [x] Moderation logs (bans, unbans, warns)
- [x] Voice logs (join, leave, move, mute/deafen events)
- [x] Channel & Server logs (channel create/delete/update, role edits, invite tracking)
- [x] Built-in dashboard Log Viewer with search, category filters & auto-update
- [x] Native channel & role dropdown selectors (no manual ID copying)

### Planned Features
- [ ] **Moderation & Security:**
  - AutoMod (anti-spam, anti-flood, bad-word filter, link/invite blocker, excessive caps & mentions)
  - Anti-Raid protection (join-rate detection & automatic lockdown mode)
  - Warn system with configurable escalation thresholds (timeout, kick, ban)
  - Staff Slash Commands (`/ban`, `/kick`, `/timeout`, `/unban`, `/warn`, `/warnings`)
  - Channel controls (Slowmode, Lock/Unlock, Purge/Clear messages)
  - Quarantine system for newly created or suspicious accounts
  - Ban appeals workflow
- [ ] **Ticket System:**
  - Customizable ticket panels with buttons or dropdown menus
  - Private support channels with category selection & staff claiming
  - User management inside tickets (add/remove members, close with reason)
  - Automatic HTML/TXT transcripts sent to a log channel or user DM
  - Ticket rating & feedback system
- [ ] **Server Management:**
  - Button Roles & Self-Assignable Role dropdown menus
  - Verification Gate (button click or simple captcha before unlocking the server)
  - Custom Embed Builder with live Discord preview & reusable templates
  - Welcome & Goodbye card background image uploader (custom banners)
  - Server backup & restore (channels, roles, and bot settings)
- [ ] **Engagement & Community:**
  - Leveling & XP system with customizable rank cards, role rewards & leaderboards
  - Giveaways system (duration, winner count, required roles, reroll)
  - Interactive Polls with live vote bars & scheduled closing
  - Suggestions system with upvote/downvote buttons & staff status tags
  - Starboard (highlight popular messages automatically)
  - Birthday tracker with automated celebration messages
- [ ] **Utility & Automations:**
  - Custom Commands & Auto-Responders (triggers with plain text or embeds)
  - Join-to-Create temporary voice channels (auto-delete when empty)
  - Reminders & Scheduled Announcements (one-time or recurring)
  - Live Server Stats voice channels (Members, Bots, Boosts counters)
  - AFK system with automatic mention replies
  - Invite Tracker (leaderboard & join source detection)
  - Twitch / YouTube / RSS live & upload notifications
- [ ] **Economy & Fun (Optional Modules):**
  - Virtual currency, daily rewards, shop & purchasable roles
  - Mini-games (coinflip, trivia, rock-paper-scissors, hangman)
- [ ] **Dashboard & Architecture Upgrades:**
  - SQLite / JSON storage adapter switch for better scalability
  - Live terminal/console log stream inside the dashboard
  - Config export/import & automatic backups
  - Theme customization (accent colors, light/dark toggle)
  - Modular command loader matching the event loader
  - Optional Discord OAuth2 login & HTTPS mode for remote hosting

---

## License

This project is licensed under the [MIT License](LICENSE).