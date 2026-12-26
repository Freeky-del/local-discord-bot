const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

module.exports = {
    name: 'userUpdate',
    async execute(oldUser, newUser) {
        if (oldUser.avatar === newUser.avatar) return;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('🖼️ Avatar cambiato')
            .setDescription(`${newUser} (\`${newUser.tag}\`) ha aggiornato la foto profilo.`)
            .setThumbnail(oldUser.displayAvatarURL({ size: 256 }))
            .setImage(newUser.displayAvatarURL({ size: 512 }))
            .setTimestamp();

        for (const guild of newUser.client.guilds.cache.values()) {
            if (guild.members.cache.has(newUser.id)) {
                await sendLog(guild, 'members', embed);
            }
        }
    }
};