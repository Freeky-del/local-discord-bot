(function () {
    const el = window.App.el;
    const state = window.App.state;

    async function loadConfig() {
        try {
            const url = state.currentGuildId
                ? `/api/config?guildId=${encodeURIComponent(state.currentGuildId)}`
                : '/api/config';
            const res = await fetch(url);
            const config = await res.json();

            const savedLang = config.language || 'it';
            el.languageSelect.value = savedLang;
            window.App.syncLangDropdownUI(savedLang);

            // Welcome
            el.welcomeEnabledEl.checked = config.welcome.enabled;
            if (el.cardWelcomeToggle) el.cardWelcomeToggle.checked = config.welcome.enabled;
            el.welcomeChannelIdEl.value = config.welcome.channelId;
            el.welcomeMessageEl.value = config.welcome.message;
            el.welcomeSendCardEl.checked = config.welcome.sendCard;
            el.welcomeCardTitleEl.value = config.welcome.cardTitle;
            el.welcomeCardColorEl.value = config.welcome.cardColor;
            if (window.App.setColorFromHex) window.App.setColorFromHex(config.welcome.cardColor);

            // Goodbye
            el.goodbyeEnabledEl.checked = config.goodbye.enabled;
            if (el.cardGoodbyeToggle) el.cardGoodbyeToggle.checked = config.goodbye.enabled;
            el.goodbyeChannelIdEl.value = config.goodbye.channelId;
            el.goodbyeMessageEl.value = config.goodbye.message;

            // DM
            const dm = config.dm || {};
            if (el.dmEnabledEl) el.dmEnabledEl.checked = !!dm.enabled;
            if (el.cardDmToggle) el.cardDmToggle.checked = !!dm.enabled;
            if (el.dmWelcomeEnabledEl) el.dmWelcomeEnabledEl.checked = !!dm.welcomeEnabled;
            if (el.dmWelcomeMessageEl) el.dmWelcomeMessageEl.value = dm.welcomeMessage || '';

            // Auto-Role
            const autoRole = config.autoRole || {};
            if (el.autoRoleEnabledEl) el.autoRoleEnabledEl.checked = !!autoRole.enabled;
            if (el.cardAutoRoleToggle) el.cardAutoRoleToggle.checked = !!autoRole.enabled;
            if (el.autoRoleIgnoreBotsEl) el.autoRoleIgnoreBotsEl.checked = autoRole.ignoreBots !== false;
            state.selectedAutoRoleIds = Array.isArray(autoRole.roleIds) ? [...autoRole.roleIds] : [];

            // Reaction Roles
            const reactionRoles = config.reactionRoles || {};
            if (el.reactionRolesEnabledEl) el.reactionRolesEnabledEl.checked = !!reactionRoles.enabled;
            if (el.cardReactionRolesToggle) el.cardReactionRolesToggle.checked = !!reactionRoles.enabled;

            // Logs
            const logs = config.logs || {};
            const logMsg = logs.messages || {};
            const logMem = logs.members || {};
            const logMod = logs.moderation || {};
            const logVoice = logs.voice || {};
            const logSrv = logs.server || {};

            if (el.logMessagesEnabledEl) el.logMessagesEnabledEl.checked = !!logMsg.enabled;
            if (el.cardLogMessagesToggle) el.cardLogMessagesToggle.checked = !!logMsg.enabled;
            if (el.logMessagesChannelIdEl) el.logMessagesChannelIdEl.value = logMsg.channelId || '';

            if (el.logMembersEnabledEl) el.logMembersEnabledEl.checked = !!logMem.enabled;
            if (el.cardLogMembersToggle) el.cardLogMembersToggle.checked = !!logMem.enabled;
            if (el.logMembersChannelIdEl) el.logMembersChannelIdEl.value = logMem.channelId || '';

            if (el.logModerationEnabledEl) el.logModerationEnabledEl.checked = !!logMod.enabled;
            if (el.cardLogModerationToggle) el.cardLogModerationToggle.checked = !!logMod.enabled;
            if (el.logModerationChannelIdEl) el.logModerationChannelIdEl.value = logMod.channelId || '';

            if (el.logVoiceEnabledEl) el.logVoiceEnabledEl.checked = !!logVoice.enabled;
            if (el.cardLogVoiceToggle) el.cardLogVoiceToggle.checked = !!logVoice.enabled;
            if (el.logVoiceChannelIdEl) el.logVoiceChannelIdEl.value = logVoice.channelId || '';

            if (el.logServerEnabledEl) el.logServerEnabledEl.checked = !!logSrv.enabled;
            if (el.cardLogServerToggle) el.cardLogServerToggle.checked = !!logSrv.enabled;
            if (el.logServerChannelIdEl) el.logServerChannelIdEl.value = logSrv.channelId || '';

            if (window.App.updateDiscordPreview) window.App.updateDiscordPreview();
            await window.App.loadServerRoles();
            await window.App.loadServerChannels();
            await window.App.applyLanguage(savedLang);
        } catch (err) {
            console.error('Errore caricamento config:', err);
        }
    }

    async function saveConfig() {
        const newConfig = {
            language: el.languageSelect.value,
            guildId: state.currentGuildId,
            welcome: {
                enabled: el.welcomeEnabledEl.checked,
                channelId: el.welcomeChannelIdEl.value.trim(),
                message: el.welcomeMessageEl.value,
                sendCard: el.welcomeSendCardEl.checked,
                cardTitle: el.welcomeCardTitleEl.value.trim() || 'BENVENUTO!',
                cardColor: el.welcomeCardColorEl.value
            },
            goodbye: {
                enabled: el.goodbyeEnabledEl.checked,
                channelId: el.goodbyeChannelIdEl.value.trim(),
                message: el.goodbyeMessageEl.value,
                sendCard: false
            },
            dm: {
                enabled: el.dmEnabledEl ? el.dmEnabledEl.checked : false,
                welcomeEnabled: el.dmWelcomeEnabledEl ? el.dmWelcomeEnabledEl.checked : false,
                welcomeMessage: el.dmWelcomeMessageEl ? el.dmWelcomeMessageEl.value : ''
            },
            autoRole: {
                enabled: el.autoRoleEnabledEl ? el.autoRoleEnabledEl.checked : false,
                roleIds: state.selectedAutoRoleIds,
                ignoreBots: el.autoRoleIgnoreBotsEl ? el.autoRoleIgnoreBotsEl.checked : true
            },
            reactionRoles: {
                enabled: el.reactionRolesEnabledEl ? el.reactionRolesEnabledEl.checked : false
            },
            logs: {
                messages: {
                    enabled: el.logMessagesEnabledEl ? el.logMessagesEnabledEl.checked : false,
                    channelId: el.logMessagesChannelIdEl ? el.logMessagesChannelIdEl.value.trim() : ''
                },
                members: {
                    enabled: el.logMembersEnabledEl ? el.logMembersEnabledEl.checked : false,
                    channelId: el.logMembersChannelIdEl ? el.logMembersChannelIdEl.value.trim() : ''
                },
                moderation: {
                    enabled: el.logModerationEnabledEl ? el.logModerationEnabledEl.checked : false,
                    channelId: el.logModerationChannelIdEl ? el.logModerationChannelIdEl.value.trim() : ''
                },
                voice: {
                    enabled: el.logVoiceEnabledEl ? el.logVoiceEnabledEl.checked : false,
                    channelId: el.logVoiceChannelIdEl ? el.logVoiceChannelIdEl.value.trim() : ''
                },
                server: {
                    enabled: el.logServerEnabledEl ? el.logServerEnabledEl.checked : false,
                    channelId: el.logServerChannelIdEl ? el.logServerChannelIdEl.value.trim() : ''
                }
            }
        };

        try {
            const res = await fetch('/api/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newConfig)
            });
            if (!res.ok) throw new Error();
            window.App.showToast('Impostazioni salvate!');
        } catch {
            window.App.showToast('Errore nel salvataggio.', true);
        }
    }

    function bindTogglePair(cardToggle, panelToggle) {
        if (!cardToggle || !panelToggle) return;
        cardToggle.addEventListener('change', () => {
            panelToggle.checked = cardToggle.checked;
            saveConfig();
        });
        panelToggle.addEventListener('change', () => {
            cardToggle.checked = panelToggle.checked;
        });
    }

    bindTogglePair(el.cardWelcomeToggle, el.welcomeEnabledEl);
    bindTogglePair(el.cardGoodbyeToggle, el.goodbyeEnabledEl);
    bindTogglePair(el.cardDmToggle, el.dmEnabledEl);
    bindTogglePair(el.cardAutoRoleToggle, el.autoRoleEnabledEl);
    bindTogglePair(el.cardReactionRolesToggle, el.reactionRolesEnabledEl);
    bindTogglePair(el.cardLogMessagesToggle, el.logMessagesEnabledEl);
    bindTogglePair(el.cardLogMembersToggle, el.logMembersEnabledEl);
    bindTogglePair(el.cardLogModerationToggle, el.logModerationEnabledEl);
    bindTogglePair(el.cardLogVoiceToggle, el.logVoiceEnabledEl);
    bindTogglePair(el.cardLogServerToggle, el.logServerEnabledEl);

    if (el.saveBtn) el.saveBtn.addEventListener('click', saveConfig);
    if (el.saveLogsBtn) el.saveLogsBtn.addEventListener('click', saveConfig);

    window.App.loadConfig = loadConfig;
    window.App.saveConfig = saveConfig;
})();