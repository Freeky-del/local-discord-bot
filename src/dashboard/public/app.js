const statusEl = document.getElementById('status');
const tagEl = document.getElementById('tag');
const guildsEl = document.getElementById('guilds');
const pingEl = document.getElementById('ping');
const sidebarStatusEl = document.getElementById('sidebar-status');
const sidebarTagEl = document.getElementById('sidebar-tag');
const languageSelect = document.getElementById('languageSelect');

const guildSelect = document.getElementById('guildSelect');
const guildDropdown = document.getElementById('guildDropdown');
const guildCurrent = document.getElementById('guildCurrent');
const guildCurrentLabel = document.getElementById('guildCurrentLabel');
const guildMenu = document.getElementById('guildMenu');
let currentGuildId = '';

const btnPauseBot = document.getElementById('btnPauseBot');
const btnRestartBot = document.getElementById('btnRestartBot');
const btnShutdownBot = document.getElementById('btnShutdownBot');

const cardWelcomeToggle = document.getElementById('cardWelcomeToggle');
const cardGoodbyeToggle = document.getElementById('cardGoodbyeToggle');
const cardDmToggle = document.getElementById('cardDmToggle');

const welcomeEnabledEl = document.getElementById('welcomeEnabled');
const welcomeChannelIdEl = document.getElementById('welcomeChannelId');
const welcomeMessageEl = document.getElementById('welcomeMessage');
const welcomeSendCardEl = document.getElementById('welcomeSendCard');
const welcomeCardTitleEl = document.getElementById('welcomeCardTitle');
const welcomeCardColorEl = document.getElementById('welcomeCardColor');

const goodbyeEnabledEl = document.getElementById('goodbyeEnabled');
const goodbyeChannelIdEl = document.getElementById('goodbyeChannelId');
const goodbyeMessageEl = document.getElementById('goodbyeMessage');

const dmEnabledEl = document.getElementById('dmEnabled');
const dmWelcomeEnabledEl = document.getElementById('dmWelcomeEnabled');
const dmWelcomeMessageEl = document.getElementById('dmWelcomeMessage');

const saveBtn = document.getElementById('saveBtn');
const toastEl = document.getElementById('toast');

const dpMessage = document.getElementById('dpMessage');
const dpCard = document.getElementById('dpCard');
const dpCardTitle = document.getElementById('dpCardTitle');
const dpCardAvatar = document.querySelector('.dp-card-avatar');
const dpBotName = document.getElementById('dpBotName');

const btnInviteBot = document.getElementById('btnInviteBot');

const cardAutoRoleToggle = document.getElementById('cardAutoRoleToggle');
const autoRoleEnabledEl = document.getElementById('autoRoleEnabled');
const autoRoleIgnoreBotsEl = document.getElementById('autoRoleIgnoreBots');
const autoRoleListEl = document.getElementById('autoRoleList');
let selectedAutoRoleIds = [];

// Navigazione viste
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) targetView.classList.add('active');

    const activeNav = document.querySelector(`.nav-item[data-view="${viewId}"]`);
    if (activeNav) activeNav.classList.add('active');
}

document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
});

// Navigazione tab
function showTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
    const panel = document.getElementById(`tab-${tabName}`);
    if (btn) btn.classList.add('active');
    if (panel) panel.classList.add('active');
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => showTab(btn.dataset.tab));
});

document.querySelectorAll('[data-open-module]').forEach(btn => {
    btn.addEventListener('click', () => {
        showView(btn.dataset.openModule);
        if (btn.dataset.tab) showTab(btn.dataset.tab);
    });
});

// Motore auto-traduzione
const originalTextMap = new WeakMap();

function getTranslatableNodes() {
    const nodes = [];
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent || ['SCRIPT', 'STYLE', 'OPTION', 'CODE'].includes(parent.tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
        }
    );

    let node;
    while ((node = walker.nextNode())) {
        if (!originalTextMap.has(node)) {
            originalTextMap.set(node, node.nodeValue);
        }
        nodes.push(node);
    }
    return nodes;
}

async function translateNow(italianText) {
    const lang = languageSelect.value;
    if (lang === 'it') return italianText;

    if (!window.DASHBOARD_TRANSLATIONS) window.DASHBOARD_TRANSLATIONS = {};
    if (!window.DASHBOARD_TRANSLATIONS[lang]) window.DASHBOARD_TRANSLATIONS[lang] = {};

    if (window.DASHBOARD_TRANSLATIONS[lang][italianText]) {
        return window.DASHBOARD_TRANSLATIONS[lang][italianText];
    }

    try {
        const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lang, texts: [italianText] })
        });
        if (res.ok) {
            const data = await res.json();
            window.DASHBOARD_TRANSLATIONS[lang] = data.translations;
            return data.translations[italianText] || italianText;
        }
    } catch (err) {
        console.error('Errore traduzione alert:', err);
    }
    return italianText;
}

async function applyLanguage(lang) {
    const nodes = getTranslatableNodes();

    if (lang === 'it') {
        nodes.forEach(node => {
            node.nodeValue = originalTextMap.get(node);
        });
        document.documentElement.lang = 'it';
        return;
    }

    if (!window.DASHBOARD_TRANSLATIONS) window.DASHBOARD_TRANSLATIONS = {};

    const existingDict = window.DASHBOARD_TRANSLATIONS[lang] || {};
    const allTexts = [...new Set(nodes.map(n => originalTextMap.get(n).trim()))];
    const missing = allTexts.filter(t => !existingDict[t]);

    if (missing.length > 0) {
        showToast('Traduzione automatica in corso...');
        try {
            const res = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lang, texts: missing })
            });
            if (res.ok) {
                const data = await res.json();
                window.DASHBOARD_TRANSLATIONS[lang] = data.translations;
            }
        } catch (err) {
            console.error('Errore auto-traduzione:', err);
        }
    }

    const dict = window.DASHBOARD_TRANSLATIONS[lang] || {};
    nodes.forEach(node => {
        const original = originalTextMap.get(node);
        const trimmed = original.trim();
        node.nodeValue = dict[trimmed] ? original.replace(trimmed, dict[trimmed]) : original;
    });

    document.documentElement.lang = lang;
}

async function showToast(italianText, isError = false) {
    const text = await translateNow(italianText);
    toastEl.textContent = text;
    toastEl.className = isError ? 'toast show error' : 'toast show';
    setTimeout(() => { toastEl.className = 'toast'; }, 2500);
}

// Lista server dal bot (dropdown custom glassmorphism)
async function loadGuilds() {
    if (!guildSelect) return;
    try {
        const res = await fetch('/api/guilds');
        if (!res.ok) return;
        const guilds = await res.json();

        guildSelect.innerHTML = '';
        if (guildMenu) guildMenu.innerHTML = '';

        if (guilds.length === 0) {
            const emptyText = await translateNow('Nessun server trovato');
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = emptyText;
            guildSelect.appendChild(opt);
            if (guildCurrentLabel) guildCurrentLabel.textContent = emptyText;
            currentGuildId = '';
            return;
        }

        guilds.forEach((g, idx) => {
            const opt = document.createElement('option');
            opt.value = g.id;
            opt.textContent = g.name;
            guildSelect.appendChild(opt);

            if (guildMenu) {
                const li = document.createElement('li');
                li.dataset.value = g.id;
                li.innerHTML = `<i class="fa-solid fa-hashtag" style="color:var(--text-muted);font-size:0.78rem;"></i> <span>${g.name}</span>`;
                if (idx === 0) li.classList.add('active');

                li.addEventListener('click', () => {
                    guildSelect.value = g.id;
                    currentGuildId = g.id;
                    if (guildCurrentLabel) guildCurrentLabel.textContent = g.name;
                    guildMenu.querySelectorAll('li').forEach(el => el.classList.remove('active'));
                    li.classList.add('active');
                    guildDropdown.classList.remove('open');
                    guildSelect.dispatchEvent(new Event('change'));
                });

                guildMenu.appendChild(li);
            }
        });

        currentGuildId = guilds[0].id;
        guildSelect.value = currentGuildId;
        if (guildCurrentLabel) guildCurrentLabel.textContent = guilds[0].name;
        await loadConfig();
    } catch (err) {
        console.error('Errore caricamento server:', err);
    }
}

async function loadServerRoles() {
    if (!autoRoleListEl) return;
    if (!currentGuildId) {
        autoRoleListEl.innerHTML = '<span style="color:var(--text-muted); font-size:0.88rem;">Seleziona un server per caricare i ruoli...</span>';
        return;
    }

    try {
        const res = await fetch(`/api/guilds/${encodeURIComponent(currentGuildId)}/roles`);
        if (!res.ok) return;
        const roles = await res.json();

        autoRoleListEl.innerHTML = '';
        if (roles.length === 0) {
            autoRoleListEl.innerHTML = '<span style="color:var(--text-muted); font-size:0.88rem;">Nessun ruolo disponibile in questo server.</span>';
            return;
        }

        autoRoleListEl.className = 'role-chips-list';
        autoRoleListEl.innerHTML = '';

        roles.forEach(role => {
            const label = document.createElement('label');
            const isSelected = selectedAutoRoleIds.includes(role.id);
            label.className = `role-chip${isSelected ? ' selected' : ''}${role.assignable ? '' : ' disabled'}`;
            label.title = role.assignable ? role.name : 'Posizione superiore al ruolo del bot';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = role.id;
            checkbox.disabled = !role.assignable;
            checkbox.checked = isSelected;

            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    if (!selectedAutoRoleIds.includes(role.id)) selectedAutoRoleIds.push(role.id);
                    label.classList.add('selected');
                } else {
                    selectedAutoRoleIds = selectedAutoRoleIds.filter(id => id !== role.id);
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
            text.textContent = role.name;

            label.append(checkbox, checkBox, dot, text);
            autoRoleListEl.appendChild(label);
        });
    } catch (err) {
        console.error('Errore caricamento ruoli:', err);
    }
}

if (guildSelect) {
    guildSelect.addEventListener('change', async () => {
        currentGuildId = guildSelect.value;
        await loadConfig();
    });
}

if (guildCurrent && guildDropdown) {
    guildCurrent.addEventListener('click', (e) => {
        e.stopPropagation();
        guildDropdown.classList.toggle('open');
        if (langDropdown) langDropdown.classList.remove('open');
    });
}

// Anteprima Discord in tempo reale
function updateDiscordPreview() {
    if (!dpMessage || !dpCard) return;

    const escapeHtml = (str) => str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    let raw = welcomeMessageEl.value || '';
    raw = escapeHtml(raw)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/{user}/g, '<span class="dp-mention">@NuovoUtente</span>')
        .replace(/{username}/g, 'NuovoUtente')
        .replace(/{server}/g, 'Il Tuo Server')
        .replace(/{count}/g, '128');

    dpMessage.innerHTML = raw || '<span style="color:#949ba4;font-style:italic;">Scrivi un messaggio di benvenuto...</span>';

    dpCard.style.display = welcomeSendCardEl.checked ? 'flex' : 'none';

    const title = welcomeCardTitleEl.value.trim() || 'BENVENUTO!';
    const color = welcomeCardColorEl.value || '#5865F2';
    dpCardTitle.textContent = title;
    dpCard.style.borderColor = color;
    dpCard.style.boxShadow = `0 8px 24px rgba(0,0,0,0.35), 0 0 18px ${color}33`;
    if (dpCardAvatar) dpCardAvatar.style.borderColor = color;

    if (dpBotName && tagEl.textContent && tagEl.textContent !== '-') {
        dpBotName.textContent = tagEl.textContent.split('#')[0];
    }
}

welcomeMessageEl.addEventListener('input', updateDiscordPreview);
welcomeCardTitleEl.addEventListener('input', updateDiscordPreview);
welcomeSendCardEl.addEventListener('change', updateDiscordPreview);

// Stato del bot
async function fetchStatus() {
    try {
        const res = await fetch('/api/status');
        if (!res.ok) throw new Error();
        const data = await res.json();

        let label = 'Offline';
        let cls = 'offline';

        if (data.online && data.paused) {
            label = await translateNow('In pausa');
            cls = 'paused';
            const resumeText = await translateNow('Riprendi');
            btnPauseBot.innerHTML = `<i class="fa-solid fa-play"></i> <span>${resumeText}</span>`;
            btnPauseBot.classList.add('is-paused');
        } else if (data.online) {
            label = 'Online';
            cls = 'online';
            const pauseText = await translateNow('Metti in pausa');
            btnPauseBot.innerHTML = `<i class="fa-solid fa-pause"></i> <span>${pauseText}</span>`;
            btnPauseBot.classList.remove('is-paused');
        }

        statusEl.textContent = label;
        statusEl.className = `stat-value ${cls}`;
        sidebarStatusEl.textContent = label;
        sidebarStatusEl.className = `badge ${cls}`;

        tagEl.textContent = data.tag || '-';
        sidebarTagEl.textContent = data.tag || '-';
        guildsEl.textContent = data.guilds;

        if (data.guilds > 0 && !currentGuildId) {
            loadGuilds();
        }

        pingEl.textContent = data.ping;

        if (btnInviteBot) {
            if (data.inviteUrl) {
                btnInviteBot.href = data.inviteUrl;
                btnInviteBot.classList.remove('disabled');
            } else {
                btnInviteBot.href = '#';
                btnInviteBot.classList.add('disabled');
            }
        }
    } catch {
        statusEl.textContent = await translateNow('Disconnesso');
        statusEl.className = 'stat-value offline';
        sidebarStatusEl.textContent = 'Offline';
        sidebarStatusEl.className = 'badge offline';
        if (btnInviteBot) {
            btnInviteBot.href = '#';
            btnInviteBot.classList.add('disabled');
        }
    }
}

// Controlli del bot: pause / restart / shutdown
async function controlBot(action) {
    try {
        const res = await fetch('/api/bot/control', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action })
        });
        if (!res.ok) throw new Error();
        const data = await res.json();

        if (action === 'pause') {
            showToast(data.paused ? 'Bot messo in pausa.' : 'Bot riattivato!');
            fetchStatus();
        } else if (action === 'restart') {
            showToast('Bot riavviato!');
            fetchStatus();
        } else if (action === 'shutdown') {
            showToast('Bot spento.');
            statusEl.textContent = 'Offline';
            statusEl.className = 'stat-value offline';
            sidebarStatusEl.textContent = 'Offline';
            sidebarStatusEl.className = 'badge offline';
        }
    } catch {
        showToast('Errore nel comando al bot.', true);
    }
}

btnPauseBot.addEventListener('click', () => controlBot('pause'));
btnRestartBot.addEventListener('click', () => controlBot('restart'));
btnShutdownBot.addEventListener('click', async () => {
    const msg = await translateNow('Vuoi davvero spegnere il bot? Per riaccenderlo dovrai rilanciare start.bat.');
    if (confirm(msg)) {
        controlBot('shutdown');
    }
});

// Carica configurazione
async function loadConfig() {
    try {
        const url = currentGuildId
            ? `/api/config?guildId=${encodeURIComponent(currentGuildId)}`
            : '/api/config';
        const res = await fetch(url);
        const config = await res.json();

        const savedLang = config.language || 'it';
        languageSelect.value = savedLang;
        syncLangDropdownUI(savedLang);

        welcomeEnabledEl.checked = config.welcome.enabled;
        cardWelcomeToggle.checked = config.welcome.enabled;
        welcomeChannelIdEl.value = config.welcome.channelId;
        welcomeMessageEl.value = config.welcome.message;
        welcomeSendCardEl.checked = config.welcome.sendCard;
        welcomeCardTitleEl.value = config.welcome.cardTitle;
        welcomeCardColorEl.value = config.welcome.cardColor;

        if (typeof setColorFromHex === 'function') setColorFromHex(config.welcome.cardColor);

        goodbyeEnabledEl.checked = config.goodbye.enabled;
        cardGoodbyeToggle.checked = config.goodbye.enabled;
        goodbyeChannelIdEl.value = config.goodbye.channelId;
        goodbyeMessageEl.value = config.goodbye.message;

        const dm = config.dm || {};
        if (dmEnabledEl) dmEnabledEl.checked = !!dm.enabled;
        if (cardDmToggle) cardDmToggle.checked = !!dm.enabled;
        if (dmWelcomeEnabledEl) dmWelcomeEnabledEl.checked = !!dm.welcomeEnabled;
        if (dmWelcomeMessageEl) dmWelcomeMessageEl.value = dm.welcomeMessage || '';

        await applyLanguage(savedLang);
        if (typeof updateDiscordPreview === 'function') updateDiscordPreview();

        const autoRole = config.autoRole || {};
        if (autoRoleEnabledEl) autoRoleEnabledEl.checked = !!autoRole.enabled;
        if (cardAutoRoleToggle) cardAutoRoleToggle.checked = !!autoRole.enabled;
        if (autoRoleIgnoreBotsEl) autoRoleIgnoreBotsEl.checked = autoRole.ignoreBots !== false;
        selectedAutoRoleIds = Array.isArray(autoRole.roleIds) ? [...autoRole.roleIds] : [];
        await loadServerRoles();
    } catch (err) {
        console.error('Errore caricamento config:', err);
    }
}

// Salva configurazione
async function saveConfig() {
    const newConfig = {
        language: languageSelect.value,
        guildId: currentGuildId,
        welcome: {
            enabled: welcomeEnabledEl.checked,
            channelId: welcomeChannelIdEl.value.trim(),
            message: welcomeMessageEl.value,
            sendCard: welcomeSendCardEl.checked,
            cardTitle: welcomeCardTitleEl.value.trim() || 'BENVENUTO!',
            cardColor: welcomeCardColorEl.value
        },
        goodbye: {
            enabled: goodbyeEnabledEl.checked,
            channelId: goodbyeChannelIdEl.value.trim(),
            message: goodbyeMessageEl.value,
            sendCard: false
        },
        dm: {
            enabled: dmEnabledEl ? dmEnabledEl.checked : false,
            welcomeEnabled: dmWelcomeEnabledEl ? dmWelcomeEnabledEl.checked : false,
            welcomeMessage: dmWelcomeMessageEl ? dmWelcomeMessageEl.value : '',
        },
        autoRole: {
            enabled: autoRoleEnabledEl ? autoRoleEnabledEl.checked : false,
            roleIds: selectedAutoRoleIds,
            ignoreBots: autoRoleIgnoreBotsEl ? autoRoleIgnoreBotsEl.checked : true
        }
    };

    try {
        const res = await fetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newConfig)
        });
        if (!res.ok) throw new Error();
        showToast('Impostazioni salvate!');
    } catch {
        showToast('Errore nel salvataggio.', true);
    }
}

languageSelect.addEventListener('change', async () => {
    await applyLanguage(languageSelect.value);
    await saveConfig();
    fetchStatus();
});

cardWelcomeToggle.addEventListener('change', () => {
    welcomeEnabledEl.checked = cardWelcomeToggle.checked;
    saveConfig();
});
welcomeEnabledEl.addEventListener('change', () => {
    cardWelcomeToggle.checked = welcomeEnabledEl.checked;
});

cardGoodbyeToggle.addEventListener('change', () => {
    goodbyeEnabledEl.checked = cardGoodbyeToggle.checked;
    saveConfig();
});
goodbyeEnabledEl.addEventListener('change', () => {
    cardGoodbyeToggle.checked = goodbyeEnabledEl.checked;
});

if (cardDmToggle && dmEnabledEl) {
    cardDmToggle.addEventListener('change', () => {
        dmEnabledEl.checked = cardDmToggle.checked;
        saveConfig();
    });
    dmEnabledEl.addEventListener('change', () => {
        cardDmToggle.checked = dmEnabledEl.checked;
    });
}

if (cardAutoRoleToggle && autoRoleEnabledEl) {
    cardAutoRoleToggle.addEventListener('change', () => {
        autoRoleEnabledEl.checked = cardAutoRoleToggle.checked;
        saveConfig();
    });
    autoRoleEnabledEl.addEventListener('change', () => {
        cardAutoRoleToggle.checked = autoRoleEnabledEl.checked;
    });
}

saveBtn.addEventListener('click', saveConfig);

// ===== Dropdown lingua custom con bandiere =====
const langDropdown = document.getElementById('langDropdown');
const langCurrent = document.getElementById('langCurrent');
const langCurrentFlag = document.getElementById('langCurrentFlag');
const langCurrentLabel = document.getElementById('langCurrentLabel');
const langMenuItems = document.querySelectorAll('#langMenu li');

function syncLangDropdownUI(langCode) {
    const item = document.querySelector(`#langMenu li[data-value="${langCode}"]`);
    if (!item) return;
    langCurrentFlag.src = `https://flagcdn.com/w20/${item.dataset.flag}.png`;
    langCurrentFlag.alt = item.dataset.flag.toUpperCase();
    langCurrentLabel.textContent = item.dataset.label;
}

langCurrent.addEventListener('click', (e) => {
    e.stopPropagation();
    langDropdown.classList.toggle('open');
    if (guildDropdown) guildDropdown.classList.remove('open');
});

langMenuItems.forEach(item => {
    item.addEventListener('click', () => {
        const value = item.dataset.value;
        languageSelect.value = value;
        syncLangDropdownUI(value);
        langDropdown.classList.remove('open');
        languageSelect.dispatchEvent(new Event('change'));
    });
});

document.addEventListener('click', () => {
    langDropdown.classList.remove('open');
    if (guildDropdown) guildDropdown.classList.remove('open');
});

// ===== Color Picker Custom Glassmorphism =====
const cpWrapper = document.getElementById('welcomeColorPicker');
const cpTrigger = document.getElementById('colorTrigger');
const cpPreview = document.getElementById('colorPreview');
const cpHexLabel = document.getElementById('colorHexLabel');
const cpSvArea = document.getElementById('cpSvArea');
const cpSvThumb = document.getElementById('cpSvThumb');
const cpHueSlider = document.getElementById('cpHueSlider');
const cpHexInput = document.getElementById('cpHexInput');
const cpPresets = document.querySelectorAll('.cp-presets button');

let cpHue = 235, cpSat = 64, cpVal = 95;
let isDraggingSv = false;

function hsvToHex(h, s, v) {
    s /= 100; v /= 100;
    const f = (n, k = (n + h / 60) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
    const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${toHex(f(5))}${toHex(f(3))}${toHex(f(1))}`.toUpperCase();
}

function hexToHsv(hex) {
    hex = hex.replace('#', '');
    if (hex.length !== 6) return { h: 235, s: 64, v: 95 };
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : Math.round((d / max) * 100);
    const v = Math.round(max * 100);
    return { h, s, v };
}

function updateColorPickerUI(updateInput = true) {
    const hex = hsvToHex(cpHue, cpSat, cpVal);
    cpSvArea.style.background = `hsl(${cpHue}, 100%, 50%)`;
    cpSvThumb.style.left = `${cpSat}%`;
    cpSvThumb.style.top = `${100 - cpVal}%`;
    cpHueSlider.value = cpHue;
    cpPreview.style.background = hex;
    cpHexLabel.textContent = hex;
    if (updateInput) cpHexInput.value = hex;
    welcomeCardColorEl.value = hex;

    if (typeof updateDiscordPreview === 'function') updateDiscordPreview();
}

function setColorFromHex(hex) {
    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;
    const hsv = hexToHsv(hex);
    cpHue = hsv.h; cpSat = hsv.s; cpVal = hsv.v;
    updateColorPickerUI(true);
}

function pickSv(e) {
    const rect = cpSvArea.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    cpSat = Math.round((x / rect.width) * 100);
    cpVal = Math.round((1 - y / rect.height) * 100);
    updateColorPickerUI(true);
}

if (cpWrapper) {
    cpTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        cpWrapper.classList.toggle('open');
    });

    cpSvArea.addEventListener('mousedown', (e) => {
        isDraggingSv = true;
        pickSv(e);
    });
    window.addEventListener('mousemove', (e) => {
        if (isDraggingSv) pickSv(e);
    });
    window.addEventListener('mouseup', () => { isDraggingSv = false; });

    cpHueSlider.addEventListener('input', () => {
        cpHue = Number(cpHueSlider.value);
        updateColorPickerUI(true);
    });

    cpHexInput.addEventListener('input', () => {
        const val = cpHexInput.value.trim();
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
            const hsv = hexToHsv(val);
            cpHue = hsv.h; cpSat = hsv.s; cpVal = hsv.v;
            updateColorPickerUI(false);
        }
    });

    cpPresets.forEach(btn => {
        btn.addEventListener('click', () => setColorFromHex(btn.dataset.color));
    });

    document.addEventListener('click', (e) => {
        if (!cpWrapper.contains(e.target)) cpWrapper.classList.remove('open');
    });
}

(async () => {
    await fetchStatus();
    await loadGuilds();
    await loadConfig();
})();
setInterval(fetchStatus, 5000);