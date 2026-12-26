const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');
const { getCurrentLang, translateBatch } = require('./i18n');
const { addLogEntry } = require('./logStore');

function getGuildLogsConfig(guildId) {
    const configPath = path.join(__dirname, '../../config.json');
    if (!fs.existsSync(configPath)) return null;
    try {
        const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        return data.guilds?.[guildId]?.logs || null;
    } catch {
        return null;
    }
}

// Controlla se una stringa è un segnaposto statico da tradurre (non contenuto utente)
function isStaticPlaceholder(value) {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    return /^\*\[[^\]]+\]\*$/.test(trimmed) || trimmed === 'Sconosciuto';
}

async function translateEmbed(embed) {
    const lang = getCurrentLang();
    if (!lang || lang === 'it' || !embed?.data) return embed;

    const data = embed.data;
    const targets = [];

    if (data.title) {
        targets.push({ get: () => data.title, set: v => embed.setTitle(v) });
    }
    if (data.footer?.text) {
        targets.push({
            get: () => data.footer.text,
            set: v => embed.setFooter({ text: v, iconURL: data.footer.icon_url })
        });
    }
    if (Array.isArray(data.fields)) {
        data.fields.forEach(f => {
            if (f.name) {
                targets.push({ get: () => f.name, set: v => { f.name = v; } });
            }
            if (isStaticPlaceholder(f.value)) {
                targets.push({ get: () => f.value, set: v => { f.value = v; } });
            }
        });
    }

    // Traduce eventuali frasi fisse dentro description (es. "ha aggiornato la foto profilo.")
    if (data.description) {
        const match = data.description.match(/^(.+\(\`.+\`\)\s+)(.+)$/);
        if (match) {
            const prefix = match[1];
            const staticPart = match[2];
            targets.push({
                get: () => staticPart,
                set: v => embed.setDescription(`${prefix}${v}`)
            });
        }
    }

    if (targets.length === 0) return embed;

    const translated = await translateBatch(targets.map(t => t.get()), lang);
    targets.forEach((t, i) => t.set(translated[i]));

    return embed;
}

async function sendLog(guild, type, embed) {
    if (!guild || guild.client.isPaused) return;
    const logsConfig = getGuildLogsConfig(guild.id);
    if (!logsConfig) return;

    const section = logsConfig[type];
    if (!section?.enabled) return;

    try {
        await translateEmbed(embed);
    } catch (err) {
        console.warn(`[LOGS:${type.toUpperCase()}] ⚠️ Errore traduzione log:`, err.message);
    }

    try {
        addLogEntry(guild.id, type, embed);
    } catch (err) {
        console.warn(`[LOGS:${type.toUpperCase()}] ⚠️ Errore salvataggio log:`, err.message);
    }

    if (!section.channelId) return;

    const channel = guild.channels.cache.get(section.channelId);
    if (!channel || !channel.isTextBased()) return;

    try {
        await channel.send({ embeds: [embed] });
    } catch (err) {
        console.warn(`[LOGS:${type.toUpperCase()}] ⚠️ Impossibile inviare log in #${channel.name}:`, err.message);
    }
}

async function logWarn(guild, user, moderator, reason) {
    const embed = new EmbedBuilder()
        .setColor('#FEE75C')
        .setTitle('⚠️ Warn assegnato')
        .setThumbnail(user.displayAvatarURL())
        .addFields(
            { name: 'Utente', value: `${user} (\`${user.tag}\`)`, inline: true },
            { name: 'Moderatore', value: moderator ? `${moderator} (\`${moderator.tag}\`)` : 'Sconosciuto', inline: true },
            { name: 'Motivo', value: reason || '*[Nessun motivo specificato]*' }
        )
        .setTimestamp();
    await sendLog(guild, 'moderation', embed);
}

module.exports = { sendLog, getGuildLogsConfig, logWarn };