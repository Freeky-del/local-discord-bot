const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

module.exports = {
    name: 'messageUpdate',
    async execute(oldMessage, newMessage) {
        if (!newMessage.guild || newMessage.author?.bot) return;
        if (oldMessage.content === newMessage.content) return;

        const before = oldMessage.content?.trim() || '*[Vuoto]*';
        const after = newMessage.content?.trim() || '*[Vuoto]*';

        const embed = new EmbedBuilder()
            .setColor('#FEE75C')
            .setTitle('✏️ Messaggio modificato')
            .setURL(newMessage.url)
            .addFields(
                { name: 'Autore', value: `${newMessage.author} (\`${newMessage.author.tag}\`)`, inline: true },
                { name: 'Canale', value: `${newMessage.channel}`, inline: true },
                { name: 'Prima', value: before.slice(0, 1024) },
                { name: 'Dopo', value: after.slice(0, 1024) }
            )
            .setTimestamp();

        await sendLog(newMessage.guild, 'messages', embed);
    }
};