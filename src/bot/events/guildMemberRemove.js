const fs = require('fs');
const path = require('path');

const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

const configPath = path.join(__dirname, '../../config.json');

module.exports = {
    name: 'guildMemberRemove',
    async execute(member, client) {
        if (client.isPaused) return;

        try {
            if (!fs.existsSync(configPath)) return;
            const fullConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
            const goodbye = fullConfig.guilds?.[member.guild.id]?.goodbye;
            if (!goodbye?.enabled || !goodbye.channelId) return;

            const channel = member.guild.channels.cache.get(goodbye.channelId);
            if (!channel || !channel.isTextBased()) return;

            const text = (goodbye.message || '{username} ha lasciato **{server}**.')
                .replace(/{user}/g, member.user.username)
                .replace(/{username}/g, member.user.username)
                .replace(/{server}/g, member.guild.name)
                .replace(/{count}/g, member.guild.memberCount);

            await channel.send({ content: text });
        } catch (err) {
            console.error('[GOODBYE] Errore evento guildMemberRemove:', err);
        }

        // Log uscita membro
        await sendLog(
            member.guild,
            'members',
            new EmbedBuilder()
                .setColor('#ED4245')
                .setTitle('📤 Membro uscito')
                .setThumbnail(member.user.displayAvatarURL())
                .addFields(
                    { name: 'Utente', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
                    { name: 'Membri rimasti', value: `${member.guild.memberCount}`, inline: true }
                )
                .setTimestamp()
        );

        // Controlla se l'uscita è stata un Kick
        try {
            const logs = await member.guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 5 });
            const entry = logs.entries.find(e =>
                e.target?.id === member.id &&
                Date.now() - e.createdTimestamp < 5000
            );
            if (entry) {
                await sendLog(
                    member.guild,
                    'moderation',
                    new EmbedBuilder()
                        .setColor('#FEE75C')
                        .setTitle('👢 Utente espulso (Kick)')
                        .setThumbnail(member.user.displayAvatarURL())
                        .addFields(
                            { name: 'Utente', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
                            { name: 'Moderatore', value: entry.executor ? `${entry.executor} (\`${entry.executor.tag}\`)` : 'Sconosciuto', inline: true },
                            { name: 'Motivo', value: entry.reason || '*[Nessun motivo specificato]*' }
                        )
                        .setTimestamp()
                );
            }
        } catch {}
    }
};