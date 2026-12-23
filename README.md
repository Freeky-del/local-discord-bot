# LocalBot — Discord.js Bot & Local Web Dashboard

A modular **Discord.js** bot paired with a modern, lightweight **local web dashboard** (glassmorphism UI, zero login required for local use) featuring real-time status monitoring, customizable Welcome/Goodbye messages with graphic Welcome Cards, and automatic multi-language support.

> **Local Use Only:** This dashboard binds strictly to `127.0.0.1` and has no authentication by design. Do **not** expose it directly to the public internet without adding authentication (e.g., Discord OAuth2) and HTTPS.

---

## Features (v1.0.0)

- **Modern Local Dashboard:** Clean sidebar navigation with pre-configured categories (*Overview*, *Server Management*, *Moderation*, *Logs & Events*, *Utility*), glassmorphism styling, and smooth hover/zoom transitions.
- **Real-Time Bot Monitor:** Live status (Online/Offline), connected servers count, WebSocket ping, and bot tag.
- **Welcome & Goodbye System:**
  - Enable/disable Join and Leave events independently straight from the dashboard.
  - Customizable messages supporting dynamic variables: `{user}`, `{username}`, `{server}`, `{count}`.
  - Changes apply immediately without restarting the bot.
- **Graphic Welcome Cards:** Automatically generates a PNG welcome card featuring the user's circular avatar, custom title, and accent color (powered by `@napi-rs/canvas`).
- **Auto-Translation (7 Languages):** Built-in language switcher with real country flags (`IT`, `EN`, `ZH`, `RU`, `FR`, `ES`, `DE`). Selecting a new language automatically translates the interface via the local backend and caches the result inside `src/dashboard/public/i18n.js` for instant future loads.

---

## Tech Stack

- **Bot:** [discord.js](https://discord.js.org/) (v14)
- **Image Generation:** [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas)
- **Backend Dashboard:** [Express](https://expressjs.com/) + `dotenv`
- **Frontend:** Vanilla HTML5, CSS3 (Glassmorphism), JavaScript + `Plus Jakarta Sans` font

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone [https://github.com/Freeky-del/local-discord-bot.git](https://github.com/Freeky-del/local-discord-bot.git)
cd local-discord-bot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory (use `.env.example` as a template):
```env
DISCORD_TOKEN=your_discord_bot_token_here
PORT=3000
```

> **Important:** Make sure **Server Members Intent** is enabled in the [Discord Developer Portal](https://discord.com/developers/applications) under **Bot → Privileged Gateway Intents**, otherwise join/leave events will not fire.

### 4. Run the bot & dashboard
```bash
node index.js
```
Open your browser and go to **`http://127.0.0.1:3000`**.

---

## Project Structure

```text
local-discord-bot/
├── .env                  # (Ignored by Git) Discord token & port
├── .env.example          # Environment variables template
├── index.js              # Entry point (starts dashboard + bot)
├── package.json
└── src/
    ├── config.json       # Bot settings (updated live via dashboard)
    ├── bot/
    │   ├── client.js     # Discord client & join/leave event handlers
    │   └── utils/
    │       └── welcomeCard.js  # Canvas welcome card generator
    └── dashboard/
        ├── server.js     # Express local server & /api/translate endpoint
        └── public/
            ├── index.html
            ├── style.css
            ├── app.js
            └── i18n.js   # Auto-generated translation cache
```

---

## Roadmap

- [x] Real-time status overview dashboard
- [x] Welcome & Goodbye system with circular avatar cards
- [x] Automatic multi-language translation with local caching (7 languages)
- [ ] **Moderation:** AutoMod, Anti-Raid, Warn System, Staff Slash Commands (`/ban`, `/kick`, `/timeout`), Slowmode & Purge, Quarantine
- [ ] **Logs & Events:** Message logs (delete/edit), Member logs (join/leave, nicknames, roles), Voice & Channel logs
- [ ] **Ticket System:** Ticket panel with buttons/dropdowns, private channels, staff claiming, and HTML/TXT transcripts
- [ ] **Server Management:** Auto-Roles, Reaction Roles / Button Roles, Verification Gate, Custom Embed Builder
- [ ] **Engagement & Community:** Leveling & XP system with rank cards, Giveaways, Polls, Suggestions system
- [ ] **Utility & Automations:** Custom Commands, Reminders, Server Stats counters, AFK system, Scheduled Announcements

---

## License

This project is licensed under the [MIT License](LICENSE).