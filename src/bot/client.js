const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Partials } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildInvites
    ],
    partials: [
        Partials.Channel,
        Partials.GuildMember,
        Partials.User,
        Partials.Message,
        Partials.Reaction
    ]
});

client.isPaused = false;

const eventsPath = path.join(__dirname, './events');
let loadedEvents = 0;
let failedEvents = 0;

if (!fs.existsSync(eventsPath)) {
    console.warn(`[EVENTS] ⚠️  Cartella eventi non trovata: ${eventsPath}`);
} else {
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    console.log(`[EVENTS] Caricamento di ${eventFiles.length} eventi in corso...`);

    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        try {
            const event = require(filePath);

            if (!event.name || typeof event.execute !== 'function') {
                console.warn(`[EVENTS] ⚠️  Saltato "${file}": mancano "name" o "execute".`);
                failedEvents++;
                continue;
            }

            if (event.once) {
                client.once(event.name, (...args) => event.execute(...args, client));
            } else {
                client.on(event.name, (...args) => event.execute(...args, client));
            }

            console.log(`[EVENTS] ✅ Caricato: ${event.name} (${file})${event.once ? ' [once]' : ''}`);
            loadedEvents++;
        } catch (err) {
            console.error(`[EVENTS] ❌ Errore nel caricamento di "${file}":`, err.message);
            failedEvents++;
        }
    }

    console.log(`[EVENTS] Riepilogo: ${loadedEvents} caricati, ${failedEvents} falliti.`);
}

client.once('clientReady', () => {
    console.log(`[BOT] Online come ${client.user.tag} | Server: ${client.guilds.cache.size}`);
});

module.exports = client;