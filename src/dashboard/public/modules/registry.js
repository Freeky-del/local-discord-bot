(function renderModuleCards() {
    const registry = window.DASHBOARD_MODULES || {};

    Object.entries(registry).forEach(([categoryId, cards]) => {
        const container = document.getElementById(`grid-${categoryId}`);
        if (!container) return;

        container.innerHTML = cards.map(card => {
            if (card.comingSoon) {
                return `
                    <div class="module-card disabled">
                        <div class="module-card-top">
                            <div>
                                <h3>${card.title}</h3>
                                <p>${card.description}</p>
                            </div>
                        </div>
                        <div class="module-card-bottom">
                            <span class="coming-soon">In arrivo</span>
                        </div>
                    </div>
                `;
            }

            return `
                <div class="module-card">
                    <div class="module-card-top">
                        <div>
                            <h3>${card.title}</h3>
                            <p>${card.description}</p>
                        </div>
                        ${card.toggleId ? `
                        <label class="switch">
                            <input type="checkbox" id="${card.toggleId}">
                            <span class="slider"></span>
                        </label>` : ''}
                    </div>
                    <div class="module-card-bottom">
                        <button class="btn-secondary" data-open-module="${card.targetView}" data-tab="${card.targetTab}">${card.buttonLabel || 'Impostazioni'}</button>
                    </div>
                </div>
            `;
        }).join('');
    });
})();