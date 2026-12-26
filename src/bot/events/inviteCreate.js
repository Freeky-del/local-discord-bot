const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

module.exports = {
    name: 'inviteCreate',
    async execute(invite) {
        if (!invite.guild) return;

        const maxUses = invite.maxUses > 0 ? `${invite.maxUses}` : '*[Illimitato]*';
        const expires = invite.expiresTimestamp
            ? `<t:${Math.floor(invite.expiresTimestamp / 1000)}:R>`
            : '*[Mai]*';

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🔗 Invito creato')
            .addFields(
                { name: 'Codice', value: `\`${invite.code}\``, inline: true },
                { name: 'Canale', value: invite.channel ? `${invite.channel}` : 'Sconosciuto', inline: true },
                { name: 'Creato da', value: invite.inviter ? `${invite.inviter} (\`${invite.inviter.tag}\`)` : 'Sconosciuto' },
                { name: 'Usi massimi', value: maxUses, inline: true },
                { name: 'Scadenza', value: expires, inline: true }
            )
            .setTimestamp();

        await sendLog(invite.guild, 'server', embed);
    }
};