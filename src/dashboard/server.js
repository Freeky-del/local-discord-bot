const express = require('express');
const path = require('path');
const fs = require('fs');
const { getLogs, clearLogs } = require('../bot/utils/logStore');

const DEFAULT_GUILD_CONFIG = {
    welcome: {
        enabled: false,
        channelId: '',
        message: 'Ciao {user}, benvenuto in **{server}**! Ora siamo in **{count}** membri.',
        sendCard: true,
        cardTitle: 'BENVENUTO!',
        cardColor: '#5865F2'
    },
    goodbye: {
        enabled: false,
        channelId: '',
        message: '{username} ha lasciato **{server}**.',
        sendCard: false
    },
    dm: {
        enabled: false,
        welcomeEnabled: false,
        welcomeMessage: 'Ciao {username}! Grazie per essere entrato in **{server}** 🎉'
    },
    autoRole: {
        enabled: false,
        roleIds: [],
        ignoreBots: true
    },
    logs: {
        messages: { enabled: false, channelId: '' },
        members: { enabled: false, channelId: '' },
        moderation: { enabled: false, channelId: '' },
        voice: { enabled: false, channelId: '' },
        server: { enabled: false, channelId: '' }
    }
};

// Legge l'oggetto dentro i18n.js
function readI18n(i18nPath) {
    if (!fs.existsSync(i18nPath)) return {};
    const content = fs.readFileSync(i18nPath, 'utf-8');
    const match = content.match(/window\.DASHBOARD_TRANSLATIONS\s*=\s*(\{[\s\S]*\})\s*;?/);
    if (!match) return {};
    try {
        return JSON.parse(match[1]);
    } catch {
        return {};
    }
}

// Salva l'oggetto aggiornato dentro i18n.js
function writeI18n(i18nPath, data) {
    const fileContent = `window.DASHBOARD_TRANSLATIONS = ${JSON.stringify(data, null, 4)};\n`;
    fs.writeFileSync(i18nPath, fileContent, 'utf-8');
}

// Traduce un testo dall'italiano alla lingua scelta (senza API key)
async function translateText(text, targetLang) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // Unisce i segmenti restituiti da Google Translate
    return data[0].map(part => part[0]).join('');
}

function readConfig(configPath) {
    if (!fs.existsSync(configPath)) {
        return { language: 'it', guilds: {} };
    }
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (!raw.guilds) {
        return { language: raw.language || 'it', guilds: {} };
    }
    return raw;
}

function startDashboard(client) {
    const app = express();
    const port = process.env.PORT || 3000;
    const configPath = path.join(__dirname, '../config.json');
    const i18nPath = path.join(__dirname, 'public', 'i18n.js');

    app.use(express.json({ limit: '1mb' }));
    app.use(express.static(path.join(__dirname, 'public')));

    // Stato del bot
    app.get('/api/status', (req, res) => {
        res.json({
            online: client.isReady() || client.ws.status === 0,
            paused: !!client.isPaused,
            tag: client.user ? client.user.tag : null,
            ping: client.ws.ping,
            guilds: client.guilds.cache.size,
            uptime: Math.floor(client.uptime / 1000) || 0,
            inviteUrl: client.user
                ? `https://discord.com/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot%20applications.commands`
                : null
        });
    });

    // Lista dei server in cui si trova il bot
    app.get('/api/guilds', (req, res) => {
        const guilds = client.guilds.cache.map(g => ({
            id: g.id,
            name: g.name,
            icon: g.iconURL({ size: 64 }) || null
        }));
        res.json(guilds);
    });

    // Lista dei ruoli assegnabili del server selezionato
    app.get('/api/guilds/:guildId/roles', (req, res) => {
        const guild = client.guilds.cache.get(req.params.guildId);
        if (!guild) return res.json([]);

        const botHighestPos = guild.members.me?.roles.highest.position ?? 0;

        const roles = guild.roles.cache
            .filter(r => r.id !== guild.id && !r.managed) // esclude @everyone e ruoli gestiti da bot/integrazioni
            .sort((a, b) => b.position - a.position)
            .map(r => ({
                id: r.id,
                name: r.name,
                color: r.hexColor !== '#000000' ? r.hexColor : '#949ba4',
                assignable: r.position < botHighestPos
            }));

        res.json(roles);
    });

    // Lista dei canali testuali del server selezionato
    app.get('/api/guilds/:guildId/channels', (req, res) => {
        const guild = client.guilds.cache.get(req.params.guildId);
        if (!guild) return res.json([]);

        const channels = guild.channels.cache
            .filter(c => c.isTextBased() && !c.isThread() && !c.isVoiceBased())
            .sort((a, b) => a.rawPosition - b.rawPosition)
            .map(c => ({
                id: c.id,
                name: c.name,
                category: c.parent ? c.parent.name : null
            }));

        res.json(channels);
    });

    // Legge la configurazione (globale + del server selezionato)
    app.get('/api/config', (req, res) => {
        try {
            const { guildId } = req.query;
            const data = readConfig(configPath);
            const guildConfig = (guildId && data.guilds[guildId])
                ? data.guilds[guildId]
                : DEFAULT_GUILD_CONFIG;

            res.json({
                language: data.language || 'it',
                welcome: { ...DEFAULT_GUILD_CONFIG.welcome, ...(guildConfig.welcome || {}) },
                goodbye: { ...DEFAULT_GUILD_CONFIG.goodbye, ...(guildConfig.goodbye || {}) },
                dm: { ...DEFAULT_GUILD_CONFIG.dm, ...(guildConfig.dm || {}) },
                autoRole: { ...DEFAULT_GUILD_CONFIG.autoRole, ...(guildConfig.autoRole || {}) },
                logs: {
                    messages: { ...DEFAULT_GUILD_CONFIG.logs.messages, ...(guildConfig.logs?.messages || {}) },
                    members: { ...DEFAULT_GUILD_CONFIG.logs.members, ...(guildConfig.logs?.members || {}) },
                    moderation: { ...DEFAULT_GUILD_CONFIG.logs.moderation, ...(guildConfig.logs?.moderation || {}) },
                    voice: { ...DEFAULT_GUILD_CONFIG.logs.voice, ...(guildConfig.logs?.voice || {}) },
                    server: { ...DEFAULT_GUILD_CONFIG.logs.server, ...(guildConfig.logs?.server || {}) }
                }
            });
        } catch (err) {
            console.error('[CONFIG] Errore lettura:', err);
            res.status(500).json({ error: 'Impossibile leggere config.json' });
        }
    });

    // Salva la configurazione (globale per lingua, per-server per i moduli)
    app.post('/api/config', (req, res) => {
        try {
            const { language, guildId, welcome, goodbye, dm, autoRole, logs } = req.body;
            const data = readConfig(configPath);

            if (language) data.language = language;
            if (guildId) {
                data.guilds[guildId] = { welcome, goodbye, dm, autoRole, logs };
            }

            fs.writeFileSync(configPath, JSON.stringify(data, null, 4), 'utf-8');
            res.json({ success: true });
        } catch (err) {
            console.error('[CONFIG] Errore salvataggio:', err);
            res.status(500).json({ error: 'Impossibile salvare config.json' });
        }
    });

    // Auto-traduzione e salvataggio dentro i18n.js
    app.post('/api/translate', async (req, res) => {
        try {
            const { lang, texts } = req.body;
            if (!lang || lang === 'it' || !Array.isArray(texts)) {
                return res.json({ lang, translations: {} });
            }

            const i18nData = readI18n(i18nPath);
            if (!i18nData[lang]) i18nData[lang] = {};

            // Filtra solo i testi non ancora tradotti in i18n.js
            const missing = [...new Set(texts)].filter(t => t && !i18nData[lang][t]);

            if (missing.length > 0) {
                console.log(`[I18N] Traduzione automatica di ${missing.length} frasi in "${lang}"...`);
                const separator = '\n|||---\n';
                const langCode = lang === 'zh' ? 'zh-CN' : lang;

                try {
                    // Una sola chiamata HTTP per tradurre tutte le frasi insieme!
                    const joined = missing.join(separator);
                    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(langCode)}&dt=t&q=${encodeURIComponent(joined)}`;
                    const tRes = await fetch(url);
                    if (!tRes.ok) throw new Error(`HTTP ${tRes.status}`);
                    const data = await tRes.json();
                    const fullTranslated = data[0].map(part => part[0]).join('');
                    const parts = fullTranslated.split(/\s*\|\|\|---\s*/);

                    if (parts.length === missing.length) {
                        missing.forEach((orig, i) => {
                            i18nData[lang][orig] = parts[i].trim();
                        });
                    } else {
                        throw new Error('Numero di segmenti non corrispondente');
                    }
                } catch (err) {
                    console.warn(`[I18N] Fallback batch parallelo (${err.message})...`);
                    await Promise.all(
                        missing.map(async (text) => {
                            try {
                                i18nData[lang][text] = await translateText(text, lang);
                            } catch {
                                i18nData[lang][text] = text;
                            }
                        })
                    );
                }

                writeI18n(i18nPath, i18nData);
                console.log(`[I18N] File i18n.js aggiornato per "${lang}"!`);
            }

            res.json({ lang, translations: i18nData[lang] });
        } catch (err) {
            console.error('[I18N] Errore:', err);
            res.status(500).json({ error: 'Errore durante la traduzione automatica' });
        }
    });

    app.post('/api/bot/control', async (req, res) => {
        const { action } = req.body;

        try {
            if (action === 'pause') {
                client.isPaused = !client.isPaused;
                console.log(`[BOT] Stato pausa: ${client.isPaused ? 'IN PAUSA' : 'ATTIVO'}`);
                return res.json({ success: true, paused: client.isPaused });
            }

            if (action === 'restart') {
                console.log('[BOT] Riavvio in corso...');
                client.isPaused = false;
                await client.destroy();
                await client.login(process.env.DISCORD_TOKEN);

                // Aspetta che il bot sia davvero tornato pronto (max 10s)
                await new Promise((resolve) => {
                    if (client.isReady()) return resolve();
                    const timer = setTimeout(resolve, 10000);
                    client.once('clientReady', () => {
                        clearTimeout(timer);
                        resolve();
                    });
                });

                console.log('[BOT] Riavviato correttamente!');
                return res.json({ success: true, online: client.isReady() });
            }

            if (action === 'shutdown') {
                console.log('[BOT] Spegnimento richiesto dalla dashboard...');
                res.json({ success: true });
                setTimeout(async () => {
                    try { await client.destroy(); } catch {}
                    process.exit(0);
                }, 400);
                return;
            }

            res.status(400).json({ error: 'Azione non valida' });
        } catch (err) {
            console.error('[BOT] Errore controllo:', err);
            res.status(500).json({ error: 'Errore durante l\'esecuzione del comando' });
        }
    });

    app.get('/api/logs', (req, res) => {
        const guildId = String(req.query.guildId || '').trim();
        if (!guildId) return res.json({ logs: [] });

        const type = String(req.query.type || 'all').trim();
        const search = String(req.query.search || '').trim();
        const limit = Number(req.query.limit) || 100;

        const logs = getLogs(guildId, { type, search, limit });
        res.json({ logs });
    });

    app.delete('/api/logs', (req, res) => {
        const guildId = String(req.query.guildId || '').trim();
        if (!guildId) {
            return res.status(400).json({ error: 'guildId mancante' });
        }

        clearLogs(guildId);
        res.json({ ok: true });
    });

    app.listen(port, '127.0.0.1', () => {
        console.log(`[DASHBOARD] Attiva su http://127.0.0.1:${port}`);
    });
}

module.exports = startDashboard;