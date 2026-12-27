(function () {
    const el = window.App.el;
    const originalTextMap = new WeakMap();
    let lastAppliedLang = 'it';

    function getTranslatableNodes() {
        const nodes = [];
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {
                    const parent = node.parentElement;
                    if (
                        !parent ||
                        ['SCRIPT', 'STYLE', 'OPTION', 'CODE'].includes(parent.tagName) ||
                        parent.closest('[data-no-translate]')
                    ) {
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
        const lang = el.languageSelect.value;
        if (lang === 'it') return italianText;

        window.DASHBOARD_TRANSLATIONS = window.DASHBOARD_TRANSLATIONS || {};
        window.DASHBOARD_TRANSLATIONS[lang] = window.DASHBOARD_TRANSLATIONS[lang] || {};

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
        if (lang === 'it' && lastAppliedLang === 'it') {
            document.documentElement.lang = 'it';
            return;
        }
        const nodes = getTranslatableNodes();

        if (lang === 'it') {
            nodes.forEach(node => {
                node.nodeValue = originalTextMap.get(node);
            });
            document.documentElement.lang = 'it';
            lastAppliedLang = 'it';
            return;
        }

        window.DASHBOARD_TRANSLATIONS = window.DASHBOARD_TRANSLATIONS || {};
        const existingDict = window.DASHBOARD_TRANSLATIONS[lang] || {};
        const allTexts = [...new Set(nodes.map(n => originalTextMap.get(n).trim()))];
        const missing = allTexts.filter(t => !existingDict[t]);

        if (missing.length > 0) {
            window.App.showToast('Traduzione automatica in corso...');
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
        lastAppliedLang = lang;
    }

    function syncLangDropdownUI(langCode) {
        const item = document.querySelector(`#langMenu li[data-value="${langCode}"]`);
        if (!item) return;
        el.langCurrentFlag.src = `https://flagcdn.com/w20/${item.dataset.flag}.png`;
        el.langCurrentFlag.alt = item.dataset.flag.toUpperCase();
        el.langCurrentLabel.textContent = item.dataset.label;
    }

    if (el.langCurrent && el.langDropdown) {
        el.langCurrent.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = !el.langDropdown.classList.contains('open');
            window.App.closeAllDropdowns();
            if (willOpen) el.langDropdown.classList.add('open');
        });
    }

    el.langMenuItems.forEach(item => {
        item.addEventListener('click', () => {
            const value = item.dataset.value;
            el.languageSelect.value = value;
            syncLangDropdownUI(value);
            el.langDropdown.classList.remove('open');
            el.languageSelect.dispatchEvent(new Event('change'));
        });
    });

    if (el.languageSelect) {
        el.languageSelect.addEventListener('change', async () => {
            await applyLanguage(el.languageSelect.value);
            await window.App.saveConfig();
            window.App.fetchStatus();
        });
    }

    window.App.translateNow = translateNow;
    window.App.applyLanguage = applyLanguage;
    window.App.syncLangDropdownUI = syncLangDropdownUI;
})();