const { createCanvas, loadImage } = require('@napi-rs/canvas');

async function generateWelcomeCard(member, title = 'BENVENUTO!', accentColor = '#23a559') {
    const width = 800;
    const height = 350;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // 1. Sfondo scuro stile Discord
    ctx.fillStyle = '#1e1f22';
    ctx.fillRect(0, 0, width, height);

    // Leggera cornice colorata
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, width - 24, height - 24);

    // 2. Testo (Titolo e Nome utente)
    ctx.textAlign = 'center';

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(title, width / 2, 265);

    ctx.fillStyle = '#f2f3f5';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(member.user.username, width / 2, 305);

    // 3. Avatar al centro racchiuso in un cerchio
    const avatarSize = 150;
    const centerX = width / 2;
    const centerY = 125;
    const radius = avatarSize / 2;

    // Bordo circolare attorno all'avatar
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2, true);
    ctx.fillStyle = accentColor;
    ctx.fill();

    // Maschera circolare per ritagliare la foto profilo
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip();

    const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 256 });
    const avatar = await loadImage(avatarURL);
    ctx.drawImage(avatar, centerX - radius, centerY - radius, avatarSize, avatarSize);
    ctx.restore();

    return canvas.toBuffer('image/png');
}

module.exports = { generateWelcomeCard };