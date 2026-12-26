(function () {
    const el = window.App.el;
    const state = window.App.state;

    let lastStateKey = '';
    let lastTag = null;
    let lastGuilds = null;
    let lastPing = null;
    let lastInviteUrl = null;

    async function fetchStatus() {
        try {
            const res = await fetch('/api/status');
            if (!res.ok) throw new Error();
            const data = await res.json();

            const lang = el.languageSelect ? el.languageSelect.value : 'it';
            const stateKey = `${data.online}-${data.paused}-${lang}`;

            if (stateKey !== lastStateKey) {
                lastStateKey = stateKey;

                let label = 'Offline';
                let cls = 'offline';

                if (data.online && data.paused) {
                    label = await window.App.translateNow('In pausa');
                    cls = 'paused';
                    const resumeText = await window.App.translateNow('Riprendi');
                    el.btnPauseBot.innerHTML = `<i class="fa-solid fa-play"></i> <span>${resumeText}</span>`;
                    el.btnPauseBot.classList.add('is-paused');
                } else if (data.online) {
                    label = 'Online';
                    cls = 'online';
                    const pauseText = await window.App.translateNow('Metti in pausa');
                    el.btnPauseBot.innerHTML = `<i class="fa-solid fa-pause"></i> <span>${pauseText}</span>`;
                    el.btnPauseBot.classList.remove('is-paused');
                }

                el.statusEl.textContent = label;
                el.statusEl.className = `stat-value ${cls}`;
                el.sidebarStatusEl.textContent = label;
                el.sidebarStatusEl.className = `badge ${cls}`;
            }

            const tag = data.tag || '-';
            if (tag !== lastTag) {
                lastTag = tag;
                el.tagEl.textContent = tag;
                el.sidebarTagEl.textContent = tag;
            }

            if (data.guilds !== lastGuilds) {
                lastGuilds = data.guilds;
                el.guildsEl.textContent = data.guilds;
            }

            if (data.ping !== lastPing) {
                lastPing = data.ping;
                el.pingEl.textContent = data.ping;
            }

            if (data.guilds > 0 && !state.currentGuildId) {
                window.App.loadGuilds();
            }

            const inviteUrl = data.inviteUrl || '';
            if (el.btnInviteBot && inviteUrl !== lastInviteUrl) {
                lastInviteUrl = inviteUrl;
                if (inviteUrl) {
                    el.btnInviteBot.href = inviteUrl;
                    el.btnInviteBot.classList.remove('disabled');
                } else {
                    el.btnInviteBot.href = '#';
                    el.btnInviteBot.classList.add('disabled');
                }
            }
        } catch {
            const lang = el.languageSelect ? el.languageSelect.value : 'it';
            const errorKey = `disconnected-${lang}`;
            if (lastStateKey !== errorKey) {
                lastStateKey = errorKey;
                el.statusEl.textContent = await window.App.translateNow('Disconnesso');
                el.statusEl.className = 'stat-value offline';
                el.sidebarStatusEl.textContent = 'Offline';
                el.sidebarStatusEl.className = 'badge offline';
                if (el.btnInviteBot) {
                    lastInviteUrl = '';
                    el.btnInviteBot.href = '#';
                    el.btnInviteBot.classList.add('disabled');
                }
            }
        }
    }

    async function controlBot(action) {
        try {
            const res = await fetch('/api/bot/control', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action })
            });
            if (!res.ok) throw new Error();
            const data = await res.json();

            lastStateKey = '';

            if (action === 'pause') {
                window.App.showToast(data.paused ? 'Bot messo in pausa.' : 'Bot riattivato!');
                fetchStatus();
            } else if (action === 'restart') {
                window.App.showToast('Bot riavviato!');
                fetchStatus();
            } else if (action === 'shutdown') {
                window.App.showToast('Bot spento.');
                el.statusEl.textContent = 'Offline';
                el.statusEl.className = 'stat-value offline';
                el.sidebarStatusEl.textContent = 'Offline';
                el.sidebarStatusEl.className = 'badge offline';
            }
        } catch {
            window.App.showToast('Errore nel comando al bot.', true);
        }
    }

    if (el.btnPauseBot) el.btnPauseBot.addEventListener('click', () => controlBot('pause'));
    if (el.btnRestartBot) el.btnRestartBot.addEventListener('click', () => controlBot('restart'));
    if (el.btnShutdownBot) {
        el.btnShutdownBot.addEventListener('click', async () => {
            const msg = await window.App.translateNow('Vuoi davvero spegnere il bot? Per riaccenderlo dovrai rilanciare start.bat.');
            if (confirm(msg)) controlBot('shutdown');
        });
    }

    window.App.fetchStatus = fetchStatus;
})();