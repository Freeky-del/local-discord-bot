const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getExecutor(guild, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleCreate, limit: 5 });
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
    name: 'roleCreate',
    async execute(role) {
        const executor = await getExecutor(role.guild, role.id);

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🎭 Ruolo creato')
            .addFields(
                { name: 'Ruolo', value: `${role} (\`${role.name}\`)`, inline: true },
                { name: 'Colore', value: `\`${role.hexColor}\``, inline: true },
                { name: 'Creato da', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto' }
            )
            .setTimestamp();

        await sendLog(role.guild, 'server', embed);
    }
};