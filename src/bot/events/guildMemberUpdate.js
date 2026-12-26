const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getAuditExecutor(guild, type, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type, limit: 5 });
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
    name: 'guildMemberUpdate',
    async execute(oldMember, newMember) {
        // Evita falsi positivi al primo aggiornamento se l'utente non era ancora in cache
        if (oldMember.partial) return;

        // Timeout applicato / rimosso
        if (oldMember.communicationDisabledUntilTimestamp !== newMember.communicationDisabledUntilTimestamp) {
            const executor = await getAuditExecutor(
                newMember.guild,
                AuditLogEvent.MemberUpdate,
                newMember.id
            );
            const until = newMember.communicationDisabledUntilTimestamp;
            const isTimedOut = !!until && until > Date.now();

            const embed = new EmbedBuilder()
                .setColor(isTimedOut ? '#FEE75C' : '#57F287')
                .setTitle(isTimedOut ? '⏳ Timeout applicato' : '✅ Timeout rimosso')
                .setThumbnail(newMember.user.displayAvatarURL())
                .addFields(
                    { name: 'Utente', value: `${newMember.user} (\`${newMember.user.tag}\`)`, inline: true },
                    { name: 'Moderatore', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true }
                )
                .setTimestamp();

            if (isTimedOut) {
                embed.addFields({ name: 'Scadenza', value: `<t:${Math.floor(until / 1000)}:R>` });
            }

            await sendLog(newMember.guild, 'moderation', embed);
        }

        // Cambio nickname
        if (oldMember.nickname !== newMember.nickname) {
            const executor = await getAuditExecutor(
                newMember.guild,
                AuditLogEvent.MemberUpdate,
                newMember.id
            );

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('🏷️ Nickname modificato')
                .setThumbnail(newMember.user.displayAvatarURL())
                .addFields(
                    { name: 'Utente', value: `${newMember.user} (\`${newMember.user.tag}\`)` },
                    { name: 'Prima', value: oldMember.nickname || '*[Nessuno]*', inline: true },
                    { name: 'Dopo', value: newMember.nickname || '*[Nessuno]*', inline: true },
                    {
                        name: 'Modificato da',
                        value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto'
                    }
                )
                .setTimestamp();

            await sendLog(newMember.guild, 'members', embed);
        }

        // Ruoli aggiunti / rimossi
        const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
        const removedRoles = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));

        if (addedRoles.size > 0 || removedRoles.size > 0) {
            const executor = await getAuditExecutor(
                newMember.guild,
                AuditLogEvent.MemberRoleUpdate,
                newMember.id
            );

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('🎭 Ruoli aggiornati')
                .setThumbnail(newMember.user.displayAvatarURL())
                .addFields({ name: 'Utente', value: `${newMember.user} (\`${newMember.user.tag}\`)` })
                .setTimestamp();

            if (addedRoles.size > 0) {
                embed.addFields({ name: 'Aggiunti', value: addedRoles.map(r => `${r}`).join(', ').slice(0, 1024) });
            }
            if (removedRoles.size > 0) {
                embed.addFields({ name: 'Rimossi', value: removedRoles.map(r => `${r}`).join(', ').slice(0, 1024) });
            }

            embed.addFields({
                name: 'Modificato da',
                value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto'
            });

            await sendLog(newMember.guild, 'members', embed);
        }
    }
};