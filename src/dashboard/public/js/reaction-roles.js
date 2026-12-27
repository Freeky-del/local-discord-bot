(function () {
    const state = window.App.state;
    const tabPanel = document.getElementById('tab-reaction-roles');
    if (!tabPanel) return;

    const channelDropdown = document.getElementById('rrChannelDropdown');
    const channelCurrent = document.getElementById('rrChannelCurrent');
    const channelLabel = document.getElementById('rrChannelLabel');
    const channelMenu = document.getElementById('rrChannelMenu');
    const channelIdInput = document.getElementById('rrChannelId');

    const webhookDropdown = document.getElementById('rrWebhookDropdown');
    const webhookCurrent = document.getElementById('rrWebhookCurrent');
    const webhookLabel = document.getElementById('rrWebhookLabel');
    const webhookMenu = document.getElementById('rrWebhookMenu');
    const webhookIdInput = document.getElementById('rrWebhookId');

    const sendModeGroup = document.getElementById('rrSendModeGroup');
    const webhookBox = document.getElementById('rrWebhookBox');
    const webhookStatus = document.getElementById('rrWebhookStatus');
    const formatGroup = document.getElementById('rrFormatGroup');
    const embedFields = document.getElementById('rrEmbedFields');
    const footerField = document.getElementById('rrFooterField');
    const titleInput = document.getElementById('rrTitle');
    const colorInput = document.getElementById('rrColor');
    const contentInput = document.getElementById('rrContent');
    const footerInput = document.getElementById('rrFooter');
    const addRoleBtn = document.getElementById('rrAddRoleBtn');
    const rolesListEl = document.getElementById('rrRolesList');
    const sendBtn = document.getElementById('rrSendBtn');
    const panelsListEl = document.getElementById('rrPanelsList');

    const previewAvatar = document.getElementById('rrPreviewAvatar');
    const previewName = document.getElementById('rrPreviewName');
    const previewBody = document.getElementById('rrPreviewBody');
    const previewReactions = document.getElementById('rrPreviewReactions');

    let sendMode = 'bot';
    let format = 'embed';
    let availableRoles = [];
    let detectedWebhooks = [];
    let roleRows = [{ emoji: '🎮', roleId: '', label: '' }];
    let previewRafPending = false;

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatPreviewText(raw) {
        let safe = escapeHtml(raw);
        safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        safe = safe.replace(/\*([^*]+)\*/g, '<em>$1</em>');
        safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
        safe = safe.replace(/\n/g, '<br>');
        return safe;
    }

    function getBotDisplayName() {
        const dpName = document.getElementById('dpBotName')?.textContent?.trim();
        return dpName || 'LocalBot';
    }

    function updateFormatUI() {
        const isEmbed = format === 'embed';
        if (embedFields) embedFields.style.display = isEmbed ? '' : 'none';
        if (footerField) footerField.style.display = isEmbed ? '' : 'none';
        updatePreview();
    }

    function updatePreview() {
        if (previewRafPending) return;
        previewRafPending = true;
        requestAnimationFrame(() => {
            previewRafPending = false;
            renderPreviewNow();
        });
    }

    function renderPreviewNow() {
        const validColor = /^#[0-9a-fA-F]{6}$/.test(colorInput?.value.trim() || '')
            ? colorInput.value.trim()
            : '#5865F2';

        if (sendMode === 'webhook') {
            const selectedWh = detectedWebhooks.find(w => w.id === webhookIdInput.value) || detectedWebhooks[0];
            previewName.textContent = selectedWh ? selectedWh.name : 'Webhook (non trovato)';
            if (selectedWh?.avatar) {
                previewAvatar.innerHTML = `<img src="${escapeHtml(selectedWh.avatar)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
            } else {
                previewAvatar.innerHTML = '<i class="fa-solid fa-link"></i>';
            }
        } else {
            previewName.textContent = getBotDisplayName();
            previewAvatar.innerHTML = '<i class="fa-brands fa-discord"></i>';
        }

        const title = titleInput?.value.trim() || '';
        const content = contentInput?.value.trim() || '';
        const footer = footerInput?.value.trim() || '';

        if (format === 'embed') {
            const embedTitle = title
                ? `<div class="rr-embed-title" data-no-translate>${escapeHtml(title)}</div>`
                : '';
            const embedDesc = content
                ? `<div class="rr-embed-desc" data-no-translate>${formatPreviewText(content)}</div>`
                : '<div class="rr-embed-desc" style="opacity:0.5;">La descrizione del tuo embed apparirà qui...</div>';
            const embedFooter = footer
                ? `<div class="rr-embed-footer" data-no-translate>${escapeHtml(footer)}</div>`
                : '';

            previewBody.innerHTML = `
                <div class="rr-embed-preview" style="border-left-color:${validColor};">
                    ${embedTitle}
                    ${embedDesc}
                    ${embedFooter}
                </div>
            `;
        } else {
            previewBody.innerHTML = content
                ? `<div class="dp-message" data-no-translate>${formatPreviewText(content)}</div>`
                : '<div class="dp-message" style="opacity:0.5;">Il tuo messaggio apparirà qui...</div>';
        }

        const activeReactions = roleRows.filter(r => r.emoji.trim());
        previewReactions.innerHTML = activeReactions.map(r => `
            <span class="rr-reaction-chip" data-no-translate>
                <span>${escapeHtml(r.emoji.trim())}</span>
                <span class="rr-reaction-count">1</span>
            </span>
        `).join('');
    }

    const EMOJI_PRESETS = [
        '🎮', '🕹️', '🎲', '🎧', '🎵', '🎬', '📸', '🎨',
        '💻', '🛠️', '⚙️', '📱', '🔔', '📢', '📌', '📝',
        '⭐', '🌟', '🔥', '💎', '👑', '🏆', '🎯', '🚀',
        '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
        '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪',
        '✅', '❌', '⚡', '🛡️', '⚔️', '🎉', '🎁', '💬',
        '⚽', '🏀', '🏎️', '✈️', '🌍', '🍕', '☕', '🌙'
    ];

    function closeRrPickers(except = null) {
        channelDropdown?.classList.remove('open');
        webhookDropdown?.classList.remove('open');
        rolesListEl?.querySelectorAll('.rr-emoji-picker.open, .channel-dropdown.open').forEach(node => {
            if (node !== except) node.classList.remove('open');
        });
    }

    function renderRoleRows() {
        rolesListEl.innerHTML = '';

        roleRows.forEach((row, idx) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'rr-role-row';

            // Custom emoji picker
            const emojiPicker = document.createElement('div');
            emojiPicker.className = 'rr-emoji-picker';

            const emojiBtn = document.createElement('button');
            emojiBtn.type = 'button';
            emojiBtn.className = 'channel-current rr-emoji-trigger';
            emojiBtn.setAttribute('aria-haspopup', 'listbox');
            emojiBtn.setAttribute('aria-expanded', 'false');
            emojiBtn.innerHTML = `<span class="rr-emoji-val" data-no-translate>${row.emoji ? escapeHtml(row.emoji) : '＋'}</span><span class="lang-arrow">▾</span>`;

            const emojiMenu = document.createElement('div');
            emojiMenu.className = 'rr-emoji-menu';
            emojiMenu.setAttribute('role', 'listbox');

            EMOJI_PRESETS.forEach(em => {
                const opt = document.createElement('button');
                opt.type = 'button';
                opt.className = `rr-emoji-option${row.emoji === em ? ' active' : ''}`;
                opt.textContent = em;
                opt.addEventListener('click', (e) => {
                    e.stopPropagation();
                    roleRows[idx].emoji = em;
                    emojiBtn.querySelector('.rr-emoji-val').textContent = em;
                    emojiMenu.querySelectorAll('.rr-emoji-option').forEach(b => b.classList.toggle('active', b.textContent === em));
                    emojiPicker.classList.remove('open');
                    emojiBtn.setAttribute('aria-expanded', 'false');
                    updatePreview();
                });
                emojiMenu.appendChild(opt);
            });

            emojiBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = !emojiPicker.classList.contains('open');
                if (window.App.closeAllDropdowns) window.App.closeAllDropdowns();
                closeRrPickers(emojiPicker);
                emojiPicker.classList.toggle('open', willOpen);
                emojiBtn.setAttribute('aria-expanded', String(willOpen));
            });

            emojiPicker.append(emojiBtn, emojiMenu);

            // Custom role dropdown (.channel-dropdown)
            const roleDropdown = document.createElement('div');
            roleDropdown.className = 'channel-dropdown';

            const selectedRole = availableRoles.find(r => r.id === row.roleId);
            const roleBtn = document.createElement('button');
            roleBtn.type = 'button';
            roleBtn.className = 'channel-current';
            roleBtn.setAttribute('aria-haspopup', 'listbox');
            roleBtn.setAttribute('aria-expanded', 'false');

            const roleIcon = selectedRole
                ? `<span class="rr-role-dot" style="background:${escapeHtml(selectedRole.color || '#949ba4')};"></span>`
                : '<i class="fa-solid fa-at"></i>';
            const roleLabelAttr = selectedRole ? ' data-no-translate' : '';
            const roleLabelText = selectedRole ? escapeHtml(selectedRole.name) : 'Seleziona ruolo...';
            roleBtn.innerHTML = `${roleIcon}<span class="rr-role-label"${roleLabelAttr}>${roleLabelText}</span><span class="lang-arrow">▾</span>`;

            const roleMenu = document.createElement('ul');
            roleMenu.className = 'channel-menu';
            roleMenu.setAttribute('role', 'listbox');

            const noneLi = document.createElement('li');
            noneLi.dataset.value = '';
            noneLi.innerHTML = '<i class="fa-solid fa-ban" style="font-size:0.78rem;opacity:0.6;"></i> <span>Seleziona ruolo...</span>';
            noneLi.addEventListener('click', (e) => {
                e.stopPropagation();
                roleRows[idx].roleId = '';
                roleRows[idx].label = '';
                roleDropdown.classList.remove('open');
                renderRoleRows();
            });
            roleMenu.appendChild(noneLi);

            availableRoles.forEach(role => {
                const li = document.createElement('li');
                li.dataset.value = role.id;
                if (role.id === row.roleId) li.classList.add('active');
                if (!role.assignable) li.classList.add('disabled');
                const suffix = role.assignable ? '' : '<span class="ch-cat">(non assegnabile)</span>';
                li.innerHTML = `<span class="rr-role-dot" style="background:${escapeHtml(role.color || '#949ba4')};"></span><span data-no-translate>${escapeHtml(role.name)}</span>${suffix}`;
                if (role.assignable) {
                    li.addEventListener('click', (e) => {
                        e.stopPropagation();
                        roleRows[idx].roleId = role.id;
                        roleRows[idx].label = role.name;
                        roleDropdown.classList.remove('open');
                        renderRoleRows();
                    });
                }
                roleMenu.appendChild(li);
            });

            roleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = !roleDropdown.classList.contains('open');
                if (window.App.closeAllDropdowns) window.App.closeAllDropdowns();
                closeRrPickers(roleDropdown);
                roleDropdown.classList.toggle('open', willOpen);
                roleBtn.setAttribute('aria-expanded', String(willOpen));
            });

            roleDropdown.append(roleBtn, roleMenu);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'btn-ctrl btn-shutdown rr-remove-btn';
            removeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            removeBtn.disabled = roleRows.length === 1;
            removeBtn.addEventListener('click', () => {
                roleRows.splice(idx, 1);
                renderRoleRows();
                updatePreview();
            });

            wrapper.append(emojiPicker, roleDropdown, removeBtn);
            rolesListEl.appendChild(wrapper);
        });
    }

    async function loadChannelsAndRoles() {
        if (!state.currentGuildId) return;

        try {
            const [chRes, rRes] = await Promise.all([
                fetch(`/api/guilds/${encodeURIComponent(state.currentGuildId)}/channels`),
                fetch(`/api/guilds/${encodeURIComponent(state.currentGuildId)}/roles`)
            ]);

            if (chRes.ok) {
                const channels = await chRes.json();
                const prev = channelIdInput.value;
                channelMenu.innerHTML = '';

                let matchedName = null;
                channels.forEach(ch => {
                    const li = document.createElement('li');
                    li.dataset.value = ch.id;
                    li.innerHTML = `<i class="fa-solid fa-hashtag" style="font-size:0.78rem;opacity:0.65;"></i> <span data-no-translate>${escapeHtml(ch.name)}</span>${ch.category ? `<span class="ch-cat">${escapeHtml(ch.category)}</span>` : ''}`;
                    if (ch.id === prev) {
                        li.classList.add('active');
                        matchedName = ch.name;
                    }
                    li.addEventListener('click', () => {
                        channelIdInput.value = ch.id;
                        channelLabel.setAttribute('data-no-translate', '');
                        channelLabel.textContent = ch.name;
                        channelMenu.querySelectorAll('li').forEach(item => item.classList.toggle('active', item.dataset.value === ch.id));
                        channelDropdown.classList.remove('open');
                        detectWebhooks();
                    });
                    channelMenu.appendChild(li);
                });

                if (matchedName) {
                    channelLabel.setAttribute('data-no-translate', '');
                    channelLabel.textContent = matchedName;
                } else {
                    channelIdInput.value = '';
                    channelLabel.removeAttribute('data-no-translate');
                    channelLabel.textContent = 'Seleziona un canale...';
                }
            }

            if (rRes.ok) {
                availableRoles = await rRes.json();
                renderRoleRows();
            }
        } catch (err) {
            console.error('Errore caricamento dati Reaction Roles:', err);
        }
    }

    async function detectWebhooks() {
        if (sendMode !== 'webhook') {
            webhookBox.style.display = 'none';
            webhookDropdown.style.display = 'none';
            detectedWebhooks = [];
            webhookIdInput.value = '';
            updatePreview();
            return;
        }

        webhookBox.style.display = 'block';
        const channelId = channelIdInput.value;

        if (!state.currentGuildId || !channelId) {
            webhookStatus.textContent = 'Seleziona un canale per rilevare automaticamente i webhook.';
            webhookDropdown.style.display = 'none';
            detectedWebhooks = [];
            webhookIdInput.value = '';
            updatePreview();
            return;
        }

        webhookStatus.textContent = 'Ricerca webhook nel canale...';
        webhookDropdown.style.display = 'none';

        try {
            const res = await fetch(`/api/guilds/${encodeURIComponent(state.currentGuildId)}/channels/${encodeURIComponent(channelId)}/webhooks`);
            const data = await res.json();

            if (!res.ok) {
                detectedWebhooks = [];
                webhookIdInput.value = '';
                webhookStatus.textContent = data.error || 'Impossibile leggere i webhook del canale.';
                updatePreview();
                return;
            }

            detectedWebhooks = Array.isArray(data.webhooks) ? data.webhooks : [];

            if (detectedWebhooks.length === 0) {
                webhookIdInput.value = '';
                webhookStatus.textContent = 'Nessun webhook trovato in questo canale. Creane uno su Discord oppure usa la modalità Bot.';
                webhookDropdown.style.display = 'none';
            } else if (detectedWebhooks.length === 1) {
                webhookIdInput.value = detectedWebhooks[0].id;
                webhookStatus.innerHTML = `Webhook rilevato automaticamente: <strong data-no-translate>${escapeHtml(detectedWebhooks[0].name)}</strong>`;
                webhookDropdown.style.display = 'none';
            } else {
                webhookStatus.textContent = `Trovati ${detectedWebhooks.length} webhook nel canale. Scegli quale usare:`;
                webhookMenu.innerHTML = '';
                detectedWebhooks.forEach((wh, idx) => {
                    const li = document.createElement('li');
                    li.dataset.value = wh.id;
                    li.innerHTML = `<i class="fa-solid fa-link" style="font-size:0.78rem;opacity:0.65;"></i> <span data-no-translate>${escapeHtml(wh.name)}</span>`;
                    if (idx === 0) {
                        li.classList.add('active');
                        webhookIdInput.value = wh.id;
                        webhookLabel.setAttribute('data-no-translate', '');
                        webhookLabel.textContent = wh.name;
                    }
                    li.addEventListener('click', () => {
                        webhookIdInput.value = wh.id;
                        webhookLabel.setAttribute('data-no-translate', '');
                        webhookLabel.textContent = wh.name;
                        webhookMenu.querySelectorAll('li').forEach(item => item.classList.toggle('active', item.dataset.value === wh.id));
                        webhookDropdown.classList.remove('open');
                        updatePreview();
                    });
                    webhookMenu.appendChild(li);
                });
                webhookDropdown.style.display = 'block';
            }
        } catch {
            detectedWebhooks = [];
            webhookIdInput.value = '';
            webhookStatus.textContent = 'Errore durante la verifica dei webhook.';
        }

        updatePreview();
    }

    async function loadPanels() {
        if (!state.currentGuildId) {
            panelsListEl.innerHTML = '<div class="log-empty">Seleziona un server.</div>';
            return;
        }

        try {
            const res = await fetch(`/api/reaction-roles?guildId=${encodeURIComponent(state.currentGuildId)}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const panels = Array.isArray(data.panels) ? data.panels : [];

            if (panels.length === 0) {
                panelsListEl.innerHTML = '<div class="log-empty">Nessun pannello Reaction Role creato.</div>';
                return;
            }

            panelsListEl.innerHTML = panels.map(p => {
                const rolesText = (p.roles || []).map(r => `${r.emoji} ${r.label || r.roleId}`).join(' · ');
                const sender = p.sendMode === 'webhook'
                    ? `Webhook (${p.webhookName || 'auto'})`
                    : 'Bot';
                return `
                    <div class="rr-panel-item">
                        <div class="rr-panel-info">
                            <strong data-no-translate>${escapeHtml(p.title || (p.format === 'normal' ? 'Messaggio normale' : 'Embed senza titolo'))}</strong>
                            <span class="rr-panel-meta" data-no-translate>#${escapeHtml(p.channelName || p.channelId)} · ${escapeHtml(sender)} · ${escapeHtml(p.format)}</span>
                            <span class="rr-panel-roles" data-no-translate>${escapeHtml(rolesText)}</span>
                        </div>
                        <button type="button" class="btn-ctrl btn-shutdown" data-delete-panel="${escapeHtml(p.messageId)}">
                            <i class="fa-solid fa-trash"></i> Elimina
                        </button>
                    </div>
                `;
            }).join('');

            panelsListEl.querySelectorAll('[data-delete-panel]').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const msgId = btn.dataset.deletePanel;
                    if (!confirm('Eliminare questo pannello Reaction Role e il relativo messaggio su Discord?')) return;
                    try {
                        const delRes = await fetch(`/api/reaction-roles/${encodeURIComponent(msgId)}?guildId=${encodeURIComponent(state.currentGuildId)}&deleteMessage=true`, {
                            method: 'DELETE'
                        });
                        if (!delRes.ok) throw new Error();
                        if (window.App.showToast) window.App.showToast('Pannello eliminato.');
                        loadPanels();
                    } catch {
                        if (window.App.showToast) window.App.showToast('Errore durante l\'eliminazione.', true);
                    }
                });
            });
        } catch {
            panelsListEl.innerHTML = '<div class="log-empty">Errore nel caricamento dei pannelli.</div>';
        }
    }

    // Eventi UI
    sendModeGroup?.querySelectorAll('.log-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            sendModeGroup.querySelectorAll('.log-pill').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sendMode = btn.dataset.mode || 'bot';
            detectWebhooks();
        });
    });

    formatGroup?.querySelectorAll('.log-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            formatGroup.querySelectorAll('.log-pill').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            format = btn.dataset.format || 'embed';
            updateFormatUI();
        });
    });

    [titleInput, colorInput, contentInput, footerInput].forEach(el => {
        el?.addEventListener('input', updatePreview);
    });

    if (window.App.initColorPicker) {
        window.App.initColorPicker('rrColorPicker', colorInput, updatePreview);
    }

    addRoleBtn?.addEventListener('click', () => {
        roleRows.push({ emoji: '', roleId: '', label: '' });
        renderRoleRows();
        updatePreview();
    });

    sendBtn?.addEventListener('click', async () => {
        if (!state.currentGuildId) return;
        const channelId = channelIdInput.value;
        if (!channelId) {
            if (window.App.showToast) window.App.showToast('Seleziona un canale.', true);
            return;
        }

        const validRoles = roleRows.filter(r => r.emoji.trim() && r.roleId.trim());
        if (validRoles.length === 0) {
            if (window.App.showToast) window.App.showToast('Aggiungi almeno una coppia emoji + ruolo.', true);
            return;
        }

        sendBtn.disabled = true;
        try {
            const res = await fetch('/api/reaction-roles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    guildId: state.currentGuildId,
                    channelId,
                    sendMode,
                    webhookId: webhookIdInput.value || '',
                    format,
                    title: titleInput.value.trim(),
                    content: contentInput.value.trim(),
                    color: colorInput.value.trim(),
                    footer: footerInput.value.trim(),
                    roles: validRoles
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Errore invio');
            if (window.App.showToast) window.App.showToast('Pannello Reaction Role inviato!');
            loadPanels();
        } catch (err) {
            if (window.App.showToast) window.App.showToast(err.message || 'Errore durante l\'invio.', true);
        } finally {
            sendBtn.disabled = false;
        }
    });

    // Apertura/chiusura dropdown custom
    [
        [channelCurrent, channelDropdown],
        [webhookCurrent, webhookDropdown]
    ].forEach(([trigger, dropdown]) => {
        if (!trigger || !dropdown) return;
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = !dropdown.classList.contains('open');
            if (window.App.closeAllDropdowns) window.App.closeAllDropdowns();
            closeRrPickers(dropdown);
            if (willOpen) dropdown.classList.add('open');
        });
    });

    document.addEventListener('click', () => closeRrPickers());

    async function refreshTab() {
        await loadChannelsAndRoles();
        await detectWebhooks();
        await loadPanels();
        updateFormatUI();
    }

    let wasActive = tabPanel.classList.contains('active');
    new MutationObserver(() => {
        const isActive = tabPanel.classList.contains('active');
        if (isActive && !wasActive) refreshTab();
        wasActive = isActive;
    }).observe(tabPanel, { attributes: true, attributeFilter: ['class'] });

    window.App.el.guildSelect?.addEventListener('change', () => {
        if (tabPanel.classList.contains('active')) refreshTab();
    });

    renderRoleRows();
    updateFormatUI();
})();