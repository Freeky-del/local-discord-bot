const { Client, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { generateWelcomeCard } = require('./utils/welcomeCard');

const defaultMessages = {
    it: {
        welcome: 'Ciao {user}, benvenuto in **{server}**! Ora siamo in **{count}** membri.',
        goodbye: '**{username}** è uscito dal server. Ora siamo in **{count}** membri.',
        cardTitle: 'BENVENUTO!'
    },
    en: {
        welcome: 'Hi {user}, welcome to **{server}**! We now have **{count}** members.',
        goodbye: '**{username}** left the server. We now have **{count}** members.',
        cardTitle: 'WELCOME!'
    },
    zh: {
        welcome: '你好 {user}，欢迎来到 **{server}**！我们现在有 **{count}** 名成员。',
        goodbye: '**{username}** 离开了服务器。我们现在有 **{count}** 名成员。',
        cardTitle: '欢迎！'
    },
    ru: {
        welcome: 'Привет, {user}, добро пожаловать на **{server}**! Нас теперь **{count}**.',
        goodbye: '**{username}** покинул(а) сервер. Нас теперь **{count}**.',
        cardTitle: 'ДОБРО ПОЖАЛОВАТЬ!'
    },
    fr: {
        welcome: 'Salut {user}, bienvenue sur **{server}** ! Nous sommes maintenant **{count}** membres.',
        goodbye: '**{username}** a quitté le serveur. Nous sommes maintenant **{count}** membres.',
        cardTitle: 'BIENVENUE !'
    },
    es: {
        welcome: '¡Hola {user}, bienvenido a **{server}**! Ahora somos **{count}** miembros.',
        goodbye: '**{username}** salió del servidor. Ahora somos **{count}** miembros.',
        cardTitle: '¡BIENVENIDO!'
    },
    de: {
        welcome: 'Hallo {user}, willkommen auf **{server}**! Wir sind jetzt **{count}** Mitglieder.',
        goodbye: '**{username}** hat den Server verlassen. Wir sind jetzt **{count}** Mitglieder.',
        cardTitle: 'WILLKOMMEN!'
    }
};

function getConfig() {
    const configPath = path.join(__dirname, '../config.json');
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
}

function formatMessage(template, member) {
    return template
        .replace(/{user}/g, `<@${member.id}>`)
        .replace(/{username}/g, member.user.username)
        .replace(/{server}/g, member.guild.name)
        .replace(/{count}/g, member.guild.memberCount);
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers
    ]
});

client.once('clientReady', () => {
    console.log(`[BOT] Online come ${client.user.tag}`);
});

// Evento: qualcuno ENTRA nel server
client.on('guildMemberAdd', async (member) => {
    const config = getConfig();
    if (!config.welcome.enabled) return;

    const channel = member.guild.channels.cache.get(config.welcome.channelId);
    if (!channel) return;

    const lang = config.language || 'it';
    const langDefaults = defaultMessages[lang] || defaultMessages.it;

    const isDefaultWelcome = config.welcome.message === defaultMessages.it.welcome;
    const rawMessage = isDefaultWelcome ? langDefaults.welcome : config.welcome.message;
    const text = formatMessage(rawMessage, member);

    const payload = { content: text };

    if (config.welcome.sendCard) {
        const isDefaultTitle = config.welcome.cardTitle === defaultMessages.it.cardTitle;
        const cardTitle = isDefaultTitle ? langDefaults.cardTitle : config.welcome.cardTitle;
        const buffer = await generateWelcomeCard(member, cardTitle, config.welcome.cardColor);
        payload.files = [new AttachmentBuilder(buffer, { name: 'welcome.png' })];
    }

    channel.send(payload).catch(console.error);
});

// Evento: qualcuno ESCE dal server
client.on('guildMemberRemove', (member) => {
    const config = getConfig();
    if (!config.goodbye.enabled) return;

    const channel = member.guild.channels.cache.get(config.goodbye.channelId);
    if (!channel) return;

    const lang = config.language || 'it';
    const langDefaults = defaultMessages[lang] || defaultMessages.it;

    const isDefaultGoodbye = config.goodbye.message === defaultMessages.it.goodbye;
    const rawMessage = isDefaultGoodbye ? langDefaults.goodbye : config.goodbye.message;
    const text = formatMessage(rawMessage, member);

    channel.send({ content: text }).catch(console.error);
});

module.exports = client;