const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getExecutor(guild, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.ChannelUpdate, limit: 5 });
        const entry = logs.entries.find(e =>
            e.target?.id === targetId &&
            Date.now() - e.createdTimestamp < 5000
        );
        return entry?.executor || null;
    } catch {
        return null;
    }
}

module.exports = {
    name: 'channelUpdate',
    async execute(oldChannel, newChannel) {
        if (!newChannel.guild) return;

        const changes = [];

        if (oldChannel.name !== newChannel.name) {
            changes.push({ name: 'Nome', value: `\`${oldChannel.name}\` → \`${newChannel.name}\`` });
        }
        if ('topic' in oldChannel && oldChannel.topic !== newChannel.topic) {
            changes.push({
                name: 'Argomento',
                value: `${oldChannel.topic || '*[Vuoto]*'} → ${newChannel.topic || '*[Vuoto]*'}`.slice(0, 1024)
            });
        }
        if ('nsfw' in oldChannel && oldChannel.nsfw !== newChannel.nsfw) {
            changes.push({ name: 'NSFW', value: `${oldChannel.nsfw ? 'Sì' : 'No'} → ${newChannel.nsfw ? 'Sì' : 'No'}` });
        }
        if ('rateLimitPerUser' in oldChannel && oldChannel.rateLimitPerUser !== newChannel.rateLimitPerUser) {
            changes.push({
                name: 'Slowmode',
                value: `${oldChannel.rateLimitPerUser}s → ${newChannel.rateLimitPerUser}s`
            });
        }

        if (changes.length === 0) return;

        const executor = await getExecutor(newChannel.guild, newChannel.id);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('✏️ Canale modificato')
            .addFields(
                { name: 'Canale', value: `${newChannel}`, inline: true },
                { name: 'Modificato da', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true },
                ...changes
            )
            .setTimestamp();

        await sendLog(newChannel.guild, 'server', embed);
    }
};