const fs = require('fs');
const path = require('path');
const { getPanelByMessage } = require('../utils/reactionRoleStore');

function isReactionRolesEnabled(guildId) {
    const configPath = path.join(__dirname, '../../config.json');
    if (!fs.existsSync(configPath)) return false;
    try {
        const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        return !!data.guilds?.[guildId]?.reactionRoles?.enabled;
    } catch {
        return false;
    }
}

function getEmojiKey(emoji) {
    return emoji.id ? `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>` : emoji.name;
}

function matchRoleMapping(panel, emoji) {
    const key = getEmojiKey(emoji);
    return (panel.roles || []).find(r => r.emoji === key || r.emoji === emoji.name || r.emoji === emoji.id);
}

module.exports = {
    name: 'messageReactionRemove',
    async execute(reaction, user) {
        if (user.bot || reaction.client.isPaused) return;

        try {
            if (reaction.partial) await reaction.fetch();
            if (reaction.message.partial) await reaction.message.fetch();
        } catch (err) {
            console.warn('[REACTION_ROLE] Impossibile recuperare la reazione:', err.message);
            return;
        }

        const guild = reaction.message.guild;
        if (!guild || !isReactionRolesEnabled(guild.id)) return;

        const panel = getPanelByMessage(guild.id, reaction.message.id);
        if (!panel) return;

        const mapping = matchRoleMapping(panel, reaction.emoji);
        if (!mapping?.roleId) return;

        try {
            const member = await guild.members.fetch(user.id);
            if (member.roles.cache.has(mapping.roleId)) {
                await member.roles.remove(mapping.roleId, 'Reaction Role rimosso');
            }
        } catch (err) {
            console.warn(`[REACTION_ROLE] Errore rimozione ruolo ${mapping.roleId} a ${user.tag}:`, err.message);
        }
    }
};