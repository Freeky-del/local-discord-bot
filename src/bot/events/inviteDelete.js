const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getExecutor(guild, code) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.InviteDelete, limit: 5 });
        const entry = logs.entries.find(e =>
            e.target?.code === code &&
            Date.now() - e.createdTimestamp < 5000
        );
        return entry?.executor || null;
    } catch {
        return null;
    }
}

module.exports = {
    name: 'inviteDelete',
    async execute(invite) {
        if (!invite.guild) return;

        const executor = await getExecutor(invite.guild, invite.code);

        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🗑️ Invito eliminato')
            .addFields(
                { name: 'Codice', value: `\`${invite.code}\``, inline: true },
                { name: 'Canale', value: invite.channel ? `${invite.channel}` : 'Sconosciuto', inline: true },
                { name: 'Eliminato da', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto' }
            )
            .setTimestamp();

        await sendLog(invite.guild, 'server', embed);
    }
};