(function () {
    const el = window.App.el;

    function updateDiscordPreview() {
        if (!el.dpMessage || !el.dpCard) return;

        const escapeHtml = (str) => str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        let raw = el.welcomeMessageEl.value || '';
        raw = escapeHtml(raw)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/{user}/g, '<span class="dp-mention">@NuovoUtente</span>')
            .replace(/{username}/g, 'NuovoUtente')
            .replace(/{server}/g, 'Il Tuo Server')
            .replace(/{count}/g, '128');

        el.dpMessage.innerHTML = raw || '<span style="color:#949ba4;font-style:italic;">Scrivi un messaggio di benvenuto...</span>';
        el.dpCard.style.display = el.welcomeSendCardEl.checked ? 'flex' : 'none';

        const title = el.welcomeCardTitleEl.value.trim() || 'BENVENUTO!';
        const color = el.welcomeCardColorEl.value || '#5865F2';
        el.dpCardTitle.textContent = title;
        el.dpCard.style.borderColor = color;
        el.dpCard.style.boxShadow = `0 8px 24px rgba(0,0,0,0.35), 0 0 18px ${color}33`;
        if (el.dpCardAvatar) el.dpCardAvatar.style.borderColor = color;

        if (el.dpBotName && el.tagEl.textContent && el.tagEl.textContent !== '-') {
            el.dpBotName.textContent = el.tagEl.textContent.split('#')[0];
        }
    }

    if (el.welcomeMessageEl) el.welcomeMessageEl.addEventListener('input', updateDiscordPreview);
    if (el.welcomeCardTitleEl) el.welcomeCardTitleEl.addEventListener('input', updateDiscordPreview);
    if (el.welcomeSendCardEl) el.welcomeSendCardEl.addEventListener('change', updateDiscordPreview);

    window.App.updateDiscordPreview = updateDiscordPreview;
})();