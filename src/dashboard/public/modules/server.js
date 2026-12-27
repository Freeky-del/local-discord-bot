window.DASHBOARD_MODULES = window.DASHBOARD_MODULES || {};
window.DASHBOARD_MODULES['cat-server'] = [
    {
        title: 'Benvenuto (Join)',
        description: 'Invia un messaggio e una welcome card opzionale quando un utente entra.',
        toggleId: 'cardWelcomeToggle',
        targetView: 'settings-welcome',
        targetTab: 'welcome'
    },
    {
        title: 'Addio (Leave)',
        description: 'Avvisa il server quando un membro decide di uscire.',
        toggleId: 'cardGoodbyeToggle',
        targetView: 'settings-welcome',
        targetTab: 'goodbye'
    },
    {
        title: 'Messaggi Privati (DM)',
        description: 'Invia un DM automatico di benvenuto, indipendente dai canali del server.',
        toggleId: 'cardDmToggle',
        targetView: 'settings-welcome',
        targetTab: 'dm'
    },
    {
        title: 'Auto-Role',
        description: 'Assegna automaticamente uno o più ruoli quando un utente entra nel server.',
        toggleId: 'cardAutoRoleToggle',
        targetView: 'settings-welcome',
        targetTab: 'autorole'
    },
    {
        title: 'Reaction Roles',
        description: 'Crea pannelli con reazioni via bot o webhook (auto-rilevato) con anteprima live.',
        toggleId: 'cardReactionRolesToggle',
        targetView: 'settings-welcome',
        targetTab: 'reaction-roles'
    }
];