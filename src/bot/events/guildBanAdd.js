const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

module.exports = {
    name: 'guildBanAdd',
    async execute(ban) {
        let executor = null;
        let reason = ban.reason || null;

        try {
            const logs = await ban.guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 5 });
            const entry = logs.entries.find(e =>
                e.target?.id === ban.user.id &&
                Date.now() - e.createdTimestamp < 5000
            );
            if (entry) {
                executor = entry.executor;
                reason = reason || entry.reason;
            }
        } catch {}

        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🔨 Utente bannato')
            .setThumbnail(ban.user.displayAvatarURL())
            .addFields(
                { name: 'Utente', value: `${ban.user} (\`${ban.user.tag}\`)`, inline: true },
                { name: 'Moderatore', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true },
                { name: 'Motivo', value: reason || '*[Nessun motivo specificato]*' }
            )
            .setTimestamp();

        await sendLog(ban.guild, 'moderation', embed);
    }
};