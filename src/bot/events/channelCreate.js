const { EmbedBuilder, AuditLogEvent, ChannelType } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

const CHANNEL_TYPES = {
    [ChannelType.GuildText]: 'Testuale',
    [ChannelType.GuildVoice]: 'Vocale',
    [ChannelType.GuildCategory]: 'Categoria',
    [ChannelType.GuildAnnouncement]: 'Annunci',
    [ChannelType.GuildStageVoice]: 'Stage',
    [ChannelType.GuildForum]: 'Forum'
};

async function getExecutor(guild, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.ChannelCreate, limit: 5 });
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
    name: 'channelCreate',
    async execute(channel) {
        if (!channel.guild) return;

        const executor = await getExecutor(channel.guild, channel.id);
        const typeLabel = CHANNEL_TYPES[channel.type] || 'Altro';

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('➕ Canale creato')
            .addFields(
                { name: 'Canale', value: `${channel} (\`#${channel.name}\`)`, inline: true },
                { name: 'Tipo', value: typeLabel, inline: true },
                { name: 'Creato da', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto' }
            )
            .setTimestamp();

        await sendLog(channel.guild, 'server', embed);
    }
};