const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

async function getVoiceExecutor(guild, targetId) {
    try {
        const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberUpdate, limit: 5 });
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
    name: 'voiceStateUpdate',
    async execute(oldState, newState) {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        const guild = newState.guild || oldState.guild;
        const oldChannel = oldState.channel;
        const newChannel = newState.channel;

        // Join vocale
        if (!oldChannel && newChannel) {
            const embed = new EmbedBuilder()
                .setColor('#57F287')
                .setTitle('🔊 Ingresso in vocale')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Canale', value: `${newChannel}`, inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        // Leave vocale
        if (oldChannel && !newChannel) {
            const embed = new EmbedBuilder()
                .setColor('#ED4245')
                .setTitle('🔇 Uscita dalla vocale')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Canale', value: `${oldChannel}`, inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        // Spostamento canale
        if (oldChannel && newChannel && oldChannel.id !== newChannel.id) {
            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('🔀 Spostato in vocale')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)` },
                    { name: 'Da', value: `${oldChannel}`, inline: true },
                    { name: 'A', value: `${newChannel}`, inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        // Mute / Deafen server (da moderatore)
        if (oldState.serverMute !== newState.serverMute) {
            const executor = await getVoiceExecutor(guild, member.id);
            const embed = new EmbedBuilder()
                .setColor(newState.serverMute ? '#ED4245' : '#57F287')
                .setTitle(newState.serverMute ? '🎙️ Mute server applicato' : '🎙️ Mute server rimosso')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Moderatore', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        if (oldState.serverDeaf !== newState.serverDeaf) {
            const executor = await getVoiceExecutor(guild, member.id);
            const embed = new EmbedBuilder()
                .setColor(newState.serverDeaf ? '#ED4245' : '#57F287')
                .setTitle(newState.serverDeaf ? '🎧 Deafen server applicato' : '🎧 Deafen server rimosso')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Moderatore', value: executor ? `${executor} (\`${executor.tag}\`)` : 'Sconosciuto', inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        // Self Mute / Self Deafen
        if (oldState.selfMute !== newState.selfMute) {
            const embed = new EmbedBuilder()
                .setColor('#949BA4')
                .setTitle(newState.selfMute ? '🔇 Microfono disattivato' : '🎤 Microfono riattivato')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Canale', value: `${newChannel || oldChannel}`, inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }

        if (oldState.selfDeaf !== newState.selfDeaf) {
            const embed = new EmbedBuilder()
                .setColor('#949BA4')
                .setTitle(newState.selfDeaf ? '🎧 Audio disattivato' : '🔊 Audio riattivato')
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Canale', value: `${newChannel || oldChannel}`, inline: true }
                )
                .setTimestamp();
            return sendLog(guild, 'voice', embed);
        }
    }
};