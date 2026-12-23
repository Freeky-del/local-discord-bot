const statusEl = document.getElementById('status');
const tagEl = document.getElementById('tag');
const guildsEl = document.getElementById('guilds');
const pingEl = document.getElementById('ping');
const sidebarStatusEl = document.getElementById('sidebar-status');
const sidebarTagEl = document.getElementById('sidebar-tag');
const languageSelect = document.getElementById('languageSelect');

const cardWelcomeToggle = document.getElementById('cardWelcomeToggle');
const cardGoodbyeToggle = document.getElementById('cardGoodbyeToggle');

const welcomeEnabledEl = document.getElementById('welcomeEnabled');
const welcomeChannelIdEl = document.getElementById('welcomeChannelId');
const welcomeMessageEl = document.getElementById('welcomeMessage');
const welcomeSendCardEl = document.getElementById('welcomeSendCard');
const welcomeCardTitleEl = document.getElementById('welcomeCardTitle');
const welcomeCardColorEl = document.getElementById('welcomeCardColor');

const goodbyeEnabledEl = document.getElementById('goodbyeEnabled');
const goodbyeChannelIdEl = document.getElementById('goodbyeChannelId');
const goodbyeMessageEl = document.getElementById('goodbyeMessage');

const saveBtn = document.getElementById('saveBtn');
const toastEl = document.getElementById('toast');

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

// Motore auto-traduzione (salva automaticamente le traduzioni in i18n.js tramite il server)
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

async function applyLanguage(lang) {
    const nodes = getTranslatableNodes();

    // Italiano: ripristina il testo originale senza chiamare il server
    if (lang === 'it') {
        nodes.forEach(node => {
            node.nodeValue = originalTextMap.get(node);
        });
        document.documentElement.lang = 'it';
        return;
    }

    if (!window.DASHBOARD_TRANSLATIONS) {
        window.DASHBOARD_TRANSLATIONS = {};
    }

    const existingDict = window.DASHBOARD_TRANSLATIONS[lang] || {};
    const allTexts = [...new Set(nodes.map(n => originalTextMap.get(n).trim()))];
    const missing = allTexts.filter(t => !existingDict[t]);

    // Se mancano traduzioni in i18n.js, le genera il server in automatico e aggiorna il file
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

// Toast tradotto
function showToast(italianText, isError = false) {
    const lang = languageSelect.value;
    const dict = (window.DASHBOARD_TRANSLATIONS && window.DASHBOARD_TRANSLATIONS[lang]) || {};
    toastEl.textContent = (lang !== 'it' && dict[italianText]) ? dict[italianText] : italianText;
    toastEl.className = isError ? 'toast show error' : 'toast show';
    setTimeout(() => { toastEl.className = 'toast'; }, 2500);
}

// Stato del bot
async function fetchStatus() {
    try {
        const res = await fetch('/api/status');
        if (!res.ok) throw new Error();
        const data = await res.json();

        const isOnline = data.online;
        const label = isOnline ? 'Online' : 'Offline';
        const cls = isOnline ? 'online' : 'offline';

        statusEl.textContent = label;
        statusEl.className = `stat-value ${cls}`;
        sidebarStatusEl.textContent = label;
        sidebarStatusEl.className = `badge ${cls}`;

        tagEl.textContent = data.tag || '-';
        sidebarTagEl.textContent = data.tag || '-';
        guildsEl.textContent = data.guilds;
        pingEl.textContent = data.ping;
    } catch {
        const lang = languageSelect.value;
        const dict = (window.DASHBOARD_TRANSLATIONS && window.DASHBOARD_TRANSLATIONS[lang]) || {};
        statusEl.textContent = (lang !== 'it' && dict['Disconnesso']) ? dict['Disconnesso'] : 'Disconnesso';
        statusEl.className = 'stat-value offline';
        sidebarStatusEl.textContent = 'Offline';
        sidebarStatusEl.className = 'badge offline';
    }
}

// Carica configurazione
async function loadConfig() {
    try {
        const res = await fetch('/api/config');
        const config = await res.json();

        const savedLang = config.language || 'it';
        languageSelect.value = savedLang;

        welcomeEnabledEl.checked = config.welcome.enabled;
        cardWelcomeToggle.checked = config.welcome.enabled;
        welcomeChannelIdEl.value = config.welcome.channelId;
        welcomeMessageEl.value = config.welcome.message;
        welcomeSendCardEl.checked = config.welcome.sendCard;
        welcomeCardTitleEl.value = config.welcome.cardTitle;
        welcomeCardColorEl.value = config.welcome.cardColor;

        goodbyeEnabledEl.checked = config.goodbye.enabled;
        cardGoodbyeToggle.checked = config.goodbye.enabled;
        goodbyeChannelIdEl.value = config.goodbye.channelId;
        goodbyeMessageEl.value = config.goodbye.message;

        await applyLanguage(savedLang);
    } catch (err) {
        console.error('Errore caricamento config:', err);
    }
}

// Salva configurazione
async function saveConfig() {
    const newConfig = {
        language: languageSelect.value,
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

// Cambio lingua in tempo reale + salvataggio
languageSelect.addEventListener('change', async () => {
    await applyLanguage(languageSelect.value);
    await saveConfig();
});

// Toggle rapidi sulle card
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
});

fetchStatus();
loadConfig();
setInterval(fetchStatus, 5000);