const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

module.exports = {
    name: 'messageDeleteBulk',
    async execute(messages, channel) {
        if (!channel?.guild) return;

        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🧹 Eliminazione di massa (Bulk Delete)')
            .addFields(
                { name: 'Canale', value: `${channel}`, inline: true },
                { name: 'Quantità', value: `**${messages.size}** messaggi`, inline: true }
            )
            .setTimestamp();

        await sendLog(channel.guild, 'messages', embed);
    }
};