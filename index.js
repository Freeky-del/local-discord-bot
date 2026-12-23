require('dotenv').config();
const client = require('./src/bot/client');
const startDashboard = require('./src/dashboard/server');

// Avvia la dashboard locale
startDashboard(client);

// Avvia il bot
client.login(process.env.DISCORD_TOKEN);