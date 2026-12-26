(function () {
    const state = window.App.state;

    const searchInput = document.getElementById('logViewerSearch');
    const filtersEl = document.getElementById('logViewerFilters');
    const listEl = document.getElementById('logViewerList');
    const refreshBtn = document.getElementById('logViewerRefreshBtn');
    const clearBtn = document.getElementById('logViewerClearBtn');
    const tabPanel = document.getElementById('tab-log-viewer');

    if (!listEl) return;

    let activeType = 'all';
    let searchTimer = null;
    let autoRefreshTimer = null;
    let lastLogsSignature = '';

    const AUTO_REFRESH_MS = 3000;

    const TYPE_LABELS = {
        messages: 'Messaggi',
        members: 'Membri',
        moderation: 'Moderazione',
        voice: 'Vocali',
        server: 'Server'
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatValue(raw) {
        let safe = escapeHtml(raw);
        safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
        safe = safe.replace(/\*([^*]+)\*/g, '<em>$1</em>');
        return safe;
    }

    function formatTime(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleString('it-IT', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    async function loadLogs({ force = false } = {}) {
        if (!state.currentGuildId) {
            lastLogsSignature = '';
            listEl.innerHTML = '<div class="log-empty">Seleziona un server per visualizzare i log.</div>';
            return;
        }

        const q = searchInput ? searchInput.value.trim() : '';
        const params = new URLSearchParams({
            guildId: state.currentGuildId,
            type: activeType,
            search: q,
            limit: '100'
        });

        try {
            const res = await fetch(`/api/logs?${params.toString()}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const logs = Array.isArray(data.logs) ? data.logs : [];

            const signature = `${state.currentGuildId}|${activeType}|${q}|${logs.length}|${logs[0]?.id || ''}`;
            if (!force && signature === lastLogsSignature) return;
            lastLogsSignature = signature;

            if (logs.length === 0) {
                const emptyMsg = window.App.translateNow
                    ? await window.App.translateNow('Nessun log trovato per i filtri selezionati.')
                    : 'Nessun log trovato per i filtri selezionati.';
                listEl.innerHTML = `<div class="log-empty">${escapeHtml(emptyMsg)}</div>`;
                return;
            }

            listEl.innerHTML = logs.map(item => {
                const badgeLabel = TYPE_LABELS[item.type] || item.type;
                const fieldsHtml = (item.fields || [])
                    .map(f => `
                        <div class="log-entry-field">
                            <span class="log-field-name">${escapeHtml(f.name)}</span>
                            <span class="log-field-value" data-no-translate>${formatValue(f.value)}</span>
                        </div>
                    `).join('');

                const descHtml = item.description
                    ? `<div class="log-entry-desc" data-no-translate>${formatValue(item.description)}</div>`
                    : '';

                return `
                    <article class="log-entry" style="border-left-color: ${escapeHtml(item.color || '#5865F2')}">
                        <div class="log-entry-header">
                            <div class="log-entry-title-wrap">
                                <span class="log-entry-badge log-badge-${escapeHtml(item.type)}">${escapeHtml(badgeLabel)}</span>
                                <strong class="log-entry-title" data-no-translate>${escapeHtml(item.title)}</strong>
                            </div>
                            <time class="log-entry-time" data-no-translate>${escapeHtml(formatTime(item.timestamp))}</time>
                        </div>
                        ${descHtml}
                        ${fieldsHtml ? `<div class="log-entry-fields">${fieldsHtml}</div>` : ''}
                    </article>
                `;
            }).join('');
        } catch {
            if (force) {
                listEl.innerHTML = '<div class="log-empty">Errore nel caricamento dei log.</div>';
            }
        }
    }

    function startAutoRefresh() {
        if (autoRefreshTimer) return;
        autoRefreshTimer = setInterval(() => {
            if (document.hidden) return;
            if (tabPanel && tabPanel.classList.contains('active')) {
                loadLogs();
            } else {
                stopAutoRefresh();
            }
        }, AUTO_REFRESH_MS);
    }

    function stopAutoRefresh() {
        if (!autoRefreshTimer) return;
        clearInterval(autoRefreshTimer);
        autoRefreshTimer = null;
    }

    if (filtersEl) {
        filtersEl.querySelectorAll('.log-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                filtersEl.querySelectorAll('.log-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeType = btn.dataset.type || 'all';
                loadLogs({ force: true });
            });
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => loadLogs({ force: true }), 220);
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => loadLogs({ force: true }));
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', async () => {
            if (!state.currentGuildId) return;
            const confirmMsg = window.App.translateNow
                ? await window.App.translateNow('Vuoi davvero svuotare tutti i log salvati per questo server?')
                : 'Vuoi davvero svuotare tutti i log salvati per questo server?';
            if (!confirm(confirmMsg)) return;

            try {
                const res = await fetch(`/api/logs?guildId=${encodeURIComponent(state.currentGuildId)}`, {
                    method: 'DELETE'
                });
                if (!res.ok) throw new Error();
                if (window.App.showToast) window.App.showToast('Log svuotati.');
                loadLogs({ force: true });
            } catch {
                if (window.App.showToast) window.App.showToast('Errore durante lo svuotamento.', true);
            }
        });
    }

    // Ricarica e attiva/ferma l'auto-update in base alla visibilità del tab
    if (tabPanel) {
        let wasActive = tabPanel.classList.contains('active');
        if (wasActive) {
            loadLogs({ force: true });
            startAutoRefresh();
        }
        new MutationObserver(() => {
            const isActive = tabPanel.classList.contains('active');
            if (isActive && !wasActive) {
                loadLogs({ force: true });
                startAutoRefresh();
            } else if (!isActive && wasActive) {
                stopAutoRefresh();
            }
            wasActive = isActive;
        }).observe(tabPanel, { attributes: true, attributeFilter: ['class'] });
    }

    // Ricarica quando cambia il server selezionato
    if (window.App.el.guildSelect) {
        window.App.el.guildSelect.addEventListener('change', () => {
            if (tabPanel && tabPanel.classList.contains('active')) {
                loadLogs({ force: true });
            }
        });
    }

    window.App.loadLogs = () => loadLogs({ force: true });
})();