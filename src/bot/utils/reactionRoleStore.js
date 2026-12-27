const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, '../../reactionRoles.json');

function readAll() {
    if (!fs.existsSync(STORE_PATH)) return {};
    try {
        return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'));
    } catch {
        return {};
    }
}

function writeAll(data) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function getPanels(guildId) {
    if (!guildId) return [];
    const data = readAll();
    return Array.isArray(data[guildId]) ? data[guildId] : [];
}

function getPanelByMessage(guildId, messageId) {
    if (!guildId || !messageId) return null;
    return getPanels(guildId).find(p => p.messageId === messageId) || null;
}

function addPanel(guildId, panel) {
    if (!guildId || !panel?.messageId) return null;
    const data = readAll();
    if (!Array.isArray(data[guildId])) data[guildId] = [];

    data[guildId].unshift(panel);
    writeAll(data);
    return panel;
}

function removePanel(guildId, messageId) {
    if (!guildId || !messageId) return false;
    const data = readAll();
    if (!Array.isArray(data[guildId])) return false;

    const before = data[guildId].length;
    data[guildId] = data[guildId].filter(p => p.messageId !== messageId);
    if (data[guildId].length === before) return false;

    writeAll(data);
    return true;
}

module.exports = {
    getPanels,
    getPanelByMessage,
    addPanel,
    removePanel
};