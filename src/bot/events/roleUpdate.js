const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getExecutor(guild, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleUpdate, limit: 5 });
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
    name: 'roleUpdate',
    async execute(oldRole, newRole) {
        const changes = [];

        if (oldRole.name !== newRole.name) {
            changes.push({ name: 'Nome', value: `\`${oldRole.name}\` → \`${newRole.name}\`` });
        }
        if (oldRole.hexColor !== newRole.hexColor) {
            changes.push({ name: 'Colore', value: `\`${oldRole.hexColor}\` → \`${newRole.hexColor}\`` });
        }
        if (oldRole.hoist !== newRole.hoist) {
            changes.push({ name: 'Separato nella lista', value: `${oldRole.hoist ? 'Sì' : 'No'} → ${newRole.hoist ? 'Sì' : 'No'}` });
        }
        if (oldRole.mentionable !== newRole.mentionable) {
            changes.push({ name: 'Menzionabile', value: `${oldRole.mentionable ? 'Sì' : 'No'} → ${newRole.mentionable ? 'Sì' : 'No'}` });
        }
        if (oldRole.permissions.bitfield !== newRole.permissions.bitfield) {
            changes.push({ name: 'Permessi', value: '*[Permessi aggiornati]*' });
        }

        if (changes.length === 0) return;

        const executor = await getExecutor(newRole.guild, newRole.id);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('✏️ Ruolo modificato')
            .addFields(
                { name: 'Ruolo', value: `${newRole}`, inline: true },
                { name: 'Modificato da', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true },
                ...changes
            )
            .setTimestamp();

        await sendLog(newRole.guild, 'server', embed);
    }
};