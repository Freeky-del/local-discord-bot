const fs = require('fs');
const path = require('path');

const LOGS_PATH = path.join(__dirname, '../../logs.json');
const MAX_LOGS_PER_GUILD = 300;

let cache = null;
let writeQueue = Promise.resolve();

function readAllLogs() {
    if (cache) return cache;
    if (!fs.existsSync(LOGS_PATH)) {
        cache = {};
        return cache;
    }
    try {
        cache = JSON.parse(fs.readFileSync(LOGS_PATH, 'utf-8'));
    } catch {
        cache = {};
    }
    return cache;
}

function writeAllLogs(data) {
    const payload = JSON.stringify(data);
    writeQueue = writeQueue
        .then(() => fs.promises.writeFile(LOGS_PATH, payload, 'utf-8'))
        .catch((err) => {
            console.warn('[LOG_STORE] Impossibile salvare logs.json:', err.message);
        });
}

function addLogEntry(guildId, type, embed) {
    if (!guildId || !embed?.data) return null;

    const data = readAllLogs();
    if (!Array.isArray(data[guildId])) data[guildId] = [];

    const d = embed.data;
    const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: d.timestamp || new Date().toISOString(),
        type,
        title: d.title || 'Log',
        color: typeof d.color === 'number'
            ? `#${d.color.toString(16).padStart(6, '0')}`
            : (d.color || '#5865F2'),
        description: d.description || '',
        fields: Array.isArray(d.fields)
            ? d.fields.map(f => ({ name: f.name || '', value: f.value || '' }))
            : []
    };

    data[guildId].unshift(entry);
    if (data[guildId].length > MAX_LOGS_PER_GUILD) {
        data[guildId] = data[guildId].slice(0, MAX_LOGS_PER_GUILD);
    }

    writeAllLogs(data);
    return entry;
}

function getLogs(guildId, { type = 'all', search = '', limit = 100 } = {}) {
    if (!guildId) return [];
    const data = readAllLogs();
    let list = Array.isArray(data[guildId]) ? data[guildId] : [];

    if (type && type !== 'all') {
        list = list.filter(item => item.type === type);
    }

    const q = search.trim().toLowerCase();
    if (q) {
        list = list.filter(item => {
            if (item.title.toLowerCase().includes(q)) return true;
            if (item.description.toLowerCase().includes(q)) return true;
            return item.fields.some(f =>
                f.name.toLowerCase().includes(q) || f.value.toLowerCase().includes(q)
            );
        });
    }

    const max = Math.max(1, Math.min(Number(limit) || 100, MAX_LOGS_PER_GUILD));
    return list.slice(0, max);
}

function clearLogs(guildId) {
    if (!guildId) return;
    const data = readAllLogs();
    data[guildId] = [];
    writeAllLogs(data);
}

module.exports = { addLogEntry, getLogs, clearLogs };