const fs = require('fs');
const path = require('path');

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
    }
};