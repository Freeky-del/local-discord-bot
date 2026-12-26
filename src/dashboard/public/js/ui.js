(function () {
    const el = window.App.el;

    function showView(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

        const targetView = document.getElementById(`view-${viewId}`);
        if (targetView) targetView.classList.add('active');

        const activeNav = document.querySelector(`.nav-item[data-view="${viewId}"]`);
        if (activeNav) activeNav.classList.add('active');
    }

    function showTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

        const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
        const panel = document.getElementById(`tab-${tabName}`);
        if (btn) btn.classList.add('active');
        if (panel) panel.classList.add('active');
    }

    function closeAllDropdowns(except = null) {
        const list = [
            el.langDropdown,
            el.guildDropdown,
            el.welcomeChannelDropdown,
            el.goodbyeChannelDropdown,
            el.logMessagesChannelDropdown,
            el.logMembersChannelDropdown,
            el.logModerationChannelDropdown,
            el.logVoiceChannelDropdown,
            el.logServerChannelDropdown
        ];
        list.forEach(dd => {
            if (dd && dd !== except) dd.classList.remove('open');
        });
    }

    async function showToast(italianText, isError = false) {
        const text = window.App.translateNow
            ? await window.App.translateNow(italianText)
            : italianText;
        if (!el.toastEl) return;
        el.toastEl.textContent = text;
        el.toastEl.className = isError ? 'toast show error' : 'toast show';
        setTimeout(() => { el.toastEl.className = 'toast'; }, 2500);
    }

    function populateChannelDropdown({ dropdown, menu, labelEl, inputEl }, channels, selectedId) {
        if (!menu || !labelEl || !inputEl) return;
        menu.innerHTML = '';

        const setActive = async (id, text, isChannelName = false) => {
            inputEl.value = id;
            if (isChannelName) {
                labelEl.setAttribute('data-no-translate', '');
                labelEl.textContent = text;
            } else {
                labelEl.removeAttribute('data-no-translate');
                labelEl.textContent = window.App.translateNow
                    ? await window.App.translateNow(text)
                    : text;
            }
            menu.querySelectorAll('li').forEach(item => {
                item.classList.toggle('active', item.dataset.value === id);
            });
        };

        const noneLi = document.createElement('li');
        noneLi.dataset.value = '';
        noneLi.innerHTML = '<i class="fa-solid fa-ban" style="font-size:0.78rem;opacity:0.6;"></i> <span>Nessun canale</span>';
        noneLi.addEventListener('click', () => {
            setActive('', 'Seleziona un canale...', false);
            dropdown.classList.remove('open');
        });
        menu.appendChild(noneLi);

        let matchedName = null;
        channels.forEach(ch => {
            const li = document.createElement('li');
            li.dataset.value = ch.id;
            li.innerHTML = `<i class="fa-solid fa-hashtag" style="font-size:0.78rem;opacity:0.65;"></i> <span data-no-translate>${ch.name}</span>${ch.category ? `<span class="ch-cat">${ch.category}</span>` : ''}`;
            if (ch.id === selectedId) {
                li.classList.add('active');
                matchedName = ch.name;
            }
            li.addEventListener('click', () => {
                setActive(ch.id, ch.name, true);
                dropdown.classList.remove('open');
            });
            menu.appendChild(li);
        });

        setActive(matchedName ? selectedId : '', matchedName || 'Seleziona un canale...', !!matchedName);
    }

    // Listener navigazione
    document.querySelectorAll('[data-view]').forEach(btn => {
        btn.addEventListener('click', () => showView(btn.dataset.view));
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => showTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-open-module]').forEach(btn => {
        btn.addEventListener('click', () => {
            showView(btn.dataset.openModule);
            if (btn.dataset.tab) showTab(btn.dataset.tab);
        });
    });

    // Listener apertura dropdown canali
    [
        [el.welcomeChannelCurrent, el.welcomeChannelDropdown],
        [el.goodbyeChannelCurrent, el.goodbyeChannelDropdown],
        [el.logMessagesChannelCurrent, el.logMessagesChannelDropdown],
        [el.logMembersChannelCurrent, el.logMembersChannelDropdown],
        [el.logModerationChannelCurrent, el.logModerationChannelDropdown],
        [el.logVoiceChannelCurrent, el.logVoiceChannelDropdown],
        [el.logServerChannelCurrent, el.logServerChannelDropdown]
    ].forEach(([trigger, dropdown]) => {
        if (!trigger || !dropdown) return;
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = !dropdown.classList.contains('open');
            closeAllDropdowns();
            if (willOpen) dropdown.classList.add('open');
        });
    });

    document.addEventListener('click', () => closeAllDropdowns());

    window.App.showView = showView;
    window.App.showTab = showTab;
    window.App.closeAllDropdowns = closeAllDropdowns;
    window.App.showToast = showToast;
    window.App.populateChannelDropdown = populateChannelDropdown;
})();