const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getDeleteExecutor(guild, authorId, channelId) {
    if (!authorId) return null;
    try {
        const logs = await guild.fetchAuditLogs({
            type: AuditLogEvent.MessageDelete,
            limit: 5
        });

        const entry = logs.entries.find(e =>
            e.target?.id === authorId &&
            e.extra?.channel?.id === channelId &&
            Date.now() - e.createdTimestamp < 5000
        );

        return entry?.executor || null;
    } catch {
        return null;
    }
}

module.exports = {
    name: 'messageDelete',
    async execute(message) {
        if (!message.guild || message.author?.bot) return;

        const executor = await getDeleteExecutor(
            message.guild,
            message.author?.id,
            message.channel?.id
        );

        const deletedBy = executor
            ? `${executor} (\`${executor.tag}\`)`
            : (message.author ? `${message.author} (\`${message.author.tag}\`)` : 'Sconosciuto');

        const content = message.content?.trim() || '*[Nessun testo / Solo allegato]*';
        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🗑️ Messaggio eliminato')
            .addFields(
                { name: 'Autore', value: message.author ? `${message.author} (\`${message.author.tag}\`)` : 'Sconosciuto', inline: true },
                { name: 'Canale', value: `${message.channel}`, inline: true },
                { name: 'Eliminato da', value: deletedBy },
                { name: 'Contenuto', value: content.slice(0, 1024) }
            )
            .setTimestamp();

        if (message.attachments?.size > 0) {
            embed.addFields({
                name: 'Allegati',
                value: message.attachments.map(a => a.name || a.url).join('\n').slice(0, 1024)
            });
        }

        await sendLog(message.guild, 'messages', embed);
    }
};