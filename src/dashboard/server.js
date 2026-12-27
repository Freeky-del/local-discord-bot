const express = require('express');
const path = require('path');
const fs = require('fs');
const { getLogs, clearLogs } = require('../bot/utils/logStore');
const { EmbedBuilder } = require('discord.js');
const { getPanels, addPanel, removePanel } = require('../bot/utils/reactionRoleStore');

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
    reactionRoles: {
        enabled: false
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
                reactionRoles: { ...DEFAULT_GUILD_CONFIG.reactionRoles, ...(guildConfig.reactionRoles || {}) },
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
            const { language, guildId, welcome, goodbye, dm, autoRole, logs, reactionRoles } = req.body;
            const data = readConfig(configPath);

            if (language) data.language = language;
            if (guildId) {
                data.guilds[guildId] = { welcome, goodbye, dm, autoRole, logs, reactionRoles };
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

    // Webhook già presenti nel canale selezionato (auto-detection)
    app.get('/api/guilds/:guildId/channels/:channelId/webhooks', async (req, res) => {
        try {
            const guild = client.guilds.cache.get(req.params.guildId);
            if (!guild) return res.status(404).json({ error: 'Server non trovato' });

            const channel = guild.channels.cache.get(req.params.channelId);
            if (!channel || !channel.isTextBased()) {
                return res.status(404).json({ error: 'Canale testuale non trovato' });
            }

            const webhooks = await channel.fetchWebhooks();
            const list = webhooks.map(wh => ({
                id: wh.id,
                name: wh.name || 'Webhook',
                avatar: wh.avatarURL() || null
            }));

            res.json({ webhooks: list });
        } catch (err) {
            res.status(403).json({
                error: 'Impossibile leggere i webhook (serve il permesso Gestisci Webhook).',
                webhooks: []
            });
        }
    });

    // Elenco pannelli Reaction Role salvati per il server
    app.get('/api/reaction-roles', (req, res) => {
        const guildId = String(req.query.guildId || '').trim();
        if (!guildId) return res.json({ panels: [] });
        res.json({ panels: getPanels(guildId) });
    });

    // Crea e invia un pannello Reaction Role (bot o webhook, normale o embed)
    app.post('/api/reaction-roles', async (req, res) => {
        try {
            const {
                guildId,
                channelId,
                sendMode = 'bot',       // 'bot' | 'webhook'
                webhookId = '',
                format = 'embed',       // 'embed' | 'normal'
                title = '',
                content = '',
                color = '#5865F2',
                footer = '',
                roles = []              // [{ emoji, roleId, label }]
            } = req.body;

            if (!guildId || !channelId) {
                return res.status(400).json({ error: 'Seleziona server e canale.' });
            }

            const validRoles = Array.isArray(roles)
                ? roles.filter(r => r && String(r.emoji || '').trim() && String(r.roleId || '').trim())
                    .map(r => ({
                        emoji: String(r.emoji).trim(),
                        roleId: String(r.roleId).trim(),
                        label: String(r.label || '').trim()
                    }))
                : [];

            if (validRoles.length === 0) {
                return res.status(400).json({ error: 'Aggiungi almeno una coppia emoji + ruolo.' });
            }

            const guild = client.guilds.cache.get(guildId);
            if (!guild) return res.status(404).json({ error: 'Server non trovato.' });

            const channel = guild.channels.cache.get(channelId);
            if (!channel || !channel.isTextBased()) {
                return res.status(404).json({ error: 'Canale testuale non trovato.' });
            }

            let payload;
            if (format === 'embed') {
                const embed = new EmbedBuilder()
                    .setColor(/^#[0-9a-fA-F]{6}$/.test(color) ? color : '#5865F2');

                if (title.trim()) embed.setTitle(title.trim());
                if (content.trim()) embed.setDescription(content.trim());
                if (footer.trim()) embed.setFooter({ text: footer.trim() });

                if (!title.trim() && !content.trim()) {
                    return res.status(400).json({ error: 'Inserisci almeno un titolo o una descrizione per l\'embed.' });
                }

                payload = { embeds: [embed] };
            } else {
                if (!content.trim()) {
                    return res.status(400).json({ error: 'Inserisci il testo del messaggio.' });
                }
                payload = { content: content.trim() };
            }

            let sentMessage;
            let usedWebhookName = null;

            if (sendMode === 'webhook') {
                const webhooks = await channel.fetchWebhooks();
                const targetWh = webhookId
                    ? webhooks.get(webhookId)
                    : webhooks.first();

                if (!targetWh) {
                    return res.status(400).json({ error: 'Nessun webhook trovato in questo canale.' });
                }

                usedWebhookName = targetWh.name || 'Webhook';
                const whSent = await targetWh.send({ ...payload, wait: true });
                sentMessage = await channel.messages.fetch(whSent.id);
            } else {
                sentMessage = await channel.send(payload);
            }

            for (const item of validRoles) {
                try {
                    await sentMessage.react(item.emoji);
                } catch (err) {
                    console.warn(`[REACTION_ROLE] Impossibile aggiungere reazione "${item.emoji}":`, err.message);
                }
            }

            const panel = addPanel(guildId, {
                messageId: sentMessage.id,
                channelId: channel.id,
                channelName: channel.name,
                sendMode,
                webhookName: usedWebhookName,
                format,
                title: title.trim(),
                content: content.trim(),
                color,
                footer: footer.trim(),
                roles: validRoles,
                createdAt: new Date().toISOString()
            });

            res.json({ success: true, panel });
        } catch (err) {
            console.error('[REACTION_ROLE] Errore invio pannello:', err);
            res.status(500).json({ error: err.message || 'Errore durante l\'invio del pannello.' });
        }
    });

    // Rimuove un pannello Reaction Role (opzionalmente cancella anche il messaggio)
    app.delete('/api/reaction-roles/:messageId', async (req, res) => {
        const guildId = String(req.query.guildId || '').trim();
        const deleteMsg = req.query.deleteMessage === 'true';
        const { messageId } = req.params;

        if (!guildId || !messageId) {
            return res.status(400).json({ error: 'guildId o messageId mancante.' });
        }

        const existing = getPanels(guildId).find(p => p.messageId === messageId);
        if (deleteMsg && existing) {
            try {
                const guild = client.guilds.cache.get(guildId);
                const channel = guild?.channels.cache.get(existing.channelId);
                const msg = await channel?.messages.fetch(messageId);
                if (msg) await msg.delete();
            } catch (err) {
                console.warn('[REACTION_ROLE] Messaggio già eliminato o non accessibile:', err.message);
            }
        }

        removePanel(guildId, messageId);
        res.json({ success: true });
    });

    app.listen(port, '127.0.0.1', () => {
        console.log(`[DASHBOARD] Attiva su http://127.0.0.1:${port}`);
    });
}

module.exports = startDashboard;