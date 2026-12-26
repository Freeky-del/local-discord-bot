(function () {
    const el = window.App.el;
    const state = window.App.state;

    async function loadGuilds() {
        if (!el.guildSelect) return;
        try {
            const res = await fetch('/api/guilds');
            if (!res.ok) return;
            const guilds = await res.json();

            el.guildSelect.innerHTML = '';
            if (el.guildMenu) el.guildMenu.innerHTML = '';

            if (guilds.length === 0) {
                const emptyText = await window.App.translateNow('Nessun server trovato');
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = emptyText;
                el.guildSelect.appendChild(opt);
                if (el.guildCurrentLabel) {
                    el.guildCurrentLabel.removeAttribute('data-no-translate');
                    el.guildCurrentLabel.textContent = emptyText;
                }
                state.currentGuildId = '';
                return;
            }

            guilds.forEach((g, idx) => {
                const opt = document.createElement('option');
                opt.value = g.id;
                opt.textContent = g.name;
                el.guildSelect.appendChild(opt);

                if (el.guildMenu) {
                    const li = document.createElement('li');
                    li.dataset.value = g.id;
                    li.innerHTML = `<i class="fa-solid fa-hashtag" style="color:var(--text-muted);font-size:0.78rem;"></i> <span data-no-translate>${g.name}</span>`;
                    if (idx === 0) li.classList.add('active');

                    li.addEventListener('click', () => {
                        el.guildSelect.value = g.id;
                        state.currentGuildId = g.id;
                        if (el.guildCurrentLabel) {
                            el.guildCurrentLabel.setAttribute('data-no-translate', '');
                            el.guildCurrentLabel.textContent = g.name;
                        }
                        el.guildMenu.querySelectorAll('li').forEach(item => item.classList.remove('active'));
                        li.classList.add('active');
                        el.guildDropdown.classList.remove('open');
                        el.guildSelect.dispatchEvent(new Event('change'));
                    });

                    el.guildMenu.appendChild(li);
                }
            });

            state.currentGuildId = guilds[0].id;
            el.guildSelect.value = state.currentGuildId;
            if (el.guildCurrentLabel) {
                el.guildCurrentLabel.setAttribute('data-no-translate', '');
                el.guildCurrentLabel.textContent = guilds[0].name;
            }
            await window.App.loadConfig();
            if (window.App.loadLogs && document.getElementById('tab-log-viewer')?.classList.contains('active')) {
                window.App.loadLogs();
            }
        } catch (err) {
            console.error('Errore caricamento server:', err);
        }
    }

    async function loadServerRoles() {
        if (!el.autoRoleListEl) return;
        if (!state.currentGuildId) {
            el.autoRoleListEl.innerHTML = '<span style="color:var(--text-muted); font-size:0.88rem;">Seleziona un server per caricare i ruoli...</span>';
            return;
        }

        try {
            const res = await fetch(`/api/guilds/${encodeURIComponent(state.currentGuildId)}/roles`);
            if (!res.ok) {
                el.autoRoleListEl.innerHTML = `<span style="color:#ef4444; font-size:0.88rem;">Errore caricamento ruoli (HTTP ${res.status}). Riavvia il bot!</span>`;
                return;
            }
            const roles = await res.json();

            el.autoRoleListEl.className = 'role-chips-list';
            el.autoRoleListEl.innerHTML = '';

            if (roles.length === 0) {
                el.autoRoleListEl.innerHTML = '<span style="color:var(--text-muted); font-size:0.88rem;">Nessun ruolo disponibile in questo server.</span>';
                return;
            }

            roles.forEach(role => {
                const label = document.createElement('label');
                const isSelected = state.selectedAutoRoleIds.includes(role.id);
                label.className = `role-chip${isSelected ? ' selected' : ''}${role.assignable ? '' : ' disabled'}`;
                label.title = role.assignable ? role.name : 'Posizione superiore al ruolo del bot';

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.value = role.id;
                checkbox.disabled = !role.assignable;
                checkbox.checked = isSelected;

                checkbox.addEventListener('change', () => {
                    if (checkbox.checked) {
                        if (!state.selectedAutoRoleIds.includes(role.id)) {
                            state.selectedAutoRoleIds.push(role.id);
                        }
                        label.classList.add('selected');
                    } else {
                        state.selectedAutoRoleIds = state.selectedAutoRoleIds.filter(id => id !== role.id);
                        label.classList.remove('selected');
                    }
                });

                const checkBox = document.createElement('span');
                checkBox.className = 'role-chip-check';
                checkBox.innerHTML = '<i class="fa-solid fa-check"></i>';

                const dot = document.createElement('span');
                dot.className = 'role-chip-dot';
                dot.style.background = role.color;

                const text = document.createElement('span');
                text.setAttribute('data-no-translate', '');
                text.textContent = role.name;

                label.append(checkbox, checkBox, dot, text);
                el.autoRoleListEl.appendChild(label);
            });
        } catch (err) {
            console.error('Errore caricamento ruoli:', err);
        }
    }

    async function loadServerChannels() {
        if (!state.currentGuildId) return;
        try {
            const res = await fetch(`/api/guilds/${encodeURIComponent(state.currentGuildId)}/channels`);
            if (!res.ok) return;
            const channels = await res.json();

            const dropdowns = [
                {
                    dropdown: el.welcomeChannelDropdown,
                    menu: el.welcomeChannelMenu,
                    labelEl: el.welcomeChannelLabel,
                    inputEl: el.welcomeChannelIdEl
                },
                {
                    dropdown: el.goodbyeChannelDropdown,
                    menu: el.goodbyeChannelMenu,
                    labelEl: el.goodbyeChannelLabel,
                    inputEl: el.goodbyeChannelIdEl
                },
                {
                    dropdown: el.logMessagesChannelDropdown,
                    menu: el.logMessagesChannelMenu,
                    labelEl: el.logMessagesChannelLabel,
                    inputEl: el.logMessagesChannelIdEl
                },
                {
                    dropdown: el.logMembersChannelDropdown,
                    menu: el.logMembersChannelMenu,
                    labelEl: el.logMembersChannelLabel,
                    inputEl: el.logMembersChannelIdEl
                },
                {
                    dropdown: el.logModerationChannelDropdown,
                    menu: el.logModerationChannelMenu,
                    labelEl: el.logModerationChannelLabel,
                    inputEl: el.logModerationChannelIdEl
                },
                {
                    dropdown: el.logVoiceChannelDropdown,
                    menu: el.logVoiceChannelMenu,
                    labelEl: el.logVoiceChannelLabel,
                    inputEl: el.logVoiceChannelIdEl
                },
                {
                    dropdown: el.logServerChannelDropdown,
                    menu: el.logServerChannelMenu,
                    labelEl: el.logServerChannelLabel,
                    inputEl: el.logServerChannelIdEl
                }
            ];

            dropdowns.forEach(dd => {
                window.App.populateChannelDropdown(dd, channels, dd.inputEl?.value || '');
            });
        } catch (err) {
            console.error('Errore caricamento canali:', err);
        }
    }

    if (el.guildSelect) {
        el.guildSelect.addEventListener('change', async () => {
            state.currentGuildId = el.guildSelect.value;
            await window.App.loadConfig();
        });
    }

    if (el.guildCurrent && el.guildDropdown) {
        el.guildCurrent.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = !el.guildDropdown.classList.contains('open');
            window.App.closeAllDropdowns();
            if (willOpen) el.guildDropdown.classList.add('open');
        });
    }

    window.App.loadGuilds = loadGuilds;
    window.App.loadServerRoles = loadServerRoles;
    window.App.loadServerChannels = loadServerChannels;
})();