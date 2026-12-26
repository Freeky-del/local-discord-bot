const fs = require('fs');
const path = require('path');
const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/sendLog');

const configPath = path.join(__dirname, '../../config.json');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member, client) {
        if (client.isPaused) return;

        try {
            if (!fs.existsSync(configPath)) return;
            const fullConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
            const guildConfig = fullConfig.guilds?.[member.guild.id];
            if (!guildConfig) return;

            const formatText = (template) => template
                .replace(/{user}/g, `<@${member.id}>`)
                .replace(/{username}/g, member.user.username)
                .replace(/{server}/g, member.guild.name)
                .replace(/{count}/g, member.guild.memberCount);

            // 1. Messaggio pubblico nel server (indipendente dal DM)
            const welcome = guildConfig.welcome;
            if (welcome?.enabled && welcome.channelId) {
                const channel = member.guild.channels.cache.get(welcome.channelId);
                if (channel && channel.isTextBased()) {
                    const payload = {
                        content: formatText(welcome.message || 'Ciao {user}, benvenuto in **{server}**!')
                    };

                    if (welcome.sendCard) {
                        const canvas = createCanvas(800, 320);
                        const ctx = canvas.getContext('2d');
                        const accent = welcome.cardColor || '#5865F2';
                        const title = (welcome.cardTitle || 'BENVENUTO!').toUpperCase();

                        const bg = ctx.createLinearGradient(0, 0, 800, 320);
                        bg.addColorStop(0, '#1e2129');
                        bg.addColorStop(1, '#12141a');
                        ctx.fillStyle = bg;
                        ctx.fillRect(0, 0, 800, 320);

                        ctx.strokeStyle = accent;
                        ctx.lineWidth = 8;
                        ctx.strokeRect(4, 4, 792, 312);

                        const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 256 });
                        const avatar = await loadImage(avatarURL);
                        ctx.save();
                        ctx.beginPath();
                        ctx.arc(400, 110, 62, 0, Math.PI * 2);
                        ctx.closePath();
                        ctx.clip();
                        ctx.drawImage(avatar, 338, 48, 124, 124);
                        ctx.restore();

                        ctx.beginPath();
                        ctx.arc(400, 110, 64, 0, Math.PI * 2);
                        ctx.strokeStyle = accent;
                        ctx.lineWidth = 5;
                        ctx.stroke();

                        ctx.fillStyle = '#ffffff';
                        ctx.font = 'bold 42px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillText(title, 400, 232);

                        ctx.fillStyle = '#b5bac1';
                        ctx.font = '24px sans-serif';
                        ctx.fillText(`${member.user.username} • Membro #${member.guild.memberCount}`, 400, 274);

                        const buffer = await canvas.encode('png');
                        payload.files = [new AttachmentBuilder(buffer, { name: 'welcome.png' })];
                    }

                    await channel.send(payload);
                }
            }

            // 2. Messaggio privato DM (indipendente dal messaggio pubblico)
            const dm = guildConfig.dm;
            if (dm?.enabled && dm.welcomeEnabled && dm.welcomeMessage) {
                try {
                    await member.send({ content: formatText(dm.welcomeMessage) });
                    console.log(`[DM] 📩 DM di benvenuto inviato a ${member.user.tag}`);
                } catch (dmErr) {
                    console.warn(`[DM] ⚠️ Impossibile inviare il DM di benvenuto a ${member.user.tag}:`, dmErr.message);
                }
            }

            // 3. Auto-Role (assegna i ruoli configurati all'ingresso)
            const autoRole = guildConfig.autoRole;
            if (autoRole?.enabled && Array.isArray(autoRole.roleIds) && autoRole.roleIds.length > 0) {
                if (autoRole.ignoreBots && member.user.bot) return;

                const validRoles = autoRole.roleIds
                    .map(id => member.guild.roles.cache.get(id))
                    .filter(role => role && role.editable);

                if (validRoles.length > 0) {
                    try {
                        await member.roles.add(validRoles, 'Auto-Role all\'ingresso');
                        console.log(`[AUTO-ROLE] ✅ Assegnati ${validRoles.length} ruoli a ${member.user.tag}`);
                    } catch (roleErr) {
                        console.warn(`[AUTO-ROLE] ⚠️ Errore assegnazione ruoli a ${member.user.tag}:`, roleErr.message);
                    }
                }
            }
        } catch (err) {
            console.error('[WELCOME] Errore evento guildMemberAdd:', err);
        }

        // Log ingresso membro
        await sendLog(
            member.guild,
            'members',
            new EmbedBuilder()
                .setColor('#57F287')
                .setTitle('📥 Membro entrato')
                .setThumbnail(member.user.displayAvatarURL())
                .addFields(
                    { name: 'Utente', value: `${member.user} (\`${member.user.tag}\`)`, inline: true },
                    { name: 'Membri totali', value: `${member.guild.memberCount}`, inline: true },
                    { name: 'Account creato', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` }
                )
                .setTimestamp()
        );
    }
};