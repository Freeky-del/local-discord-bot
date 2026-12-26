window.DASHBOARD_MODULES = window.DASHBOARD_MODULES || {};
window.DASHBOARD_MODULES['cat-logs'] = [
    {
        title: 'Log Messaggi',
        description: 'Registra messaggi eliminati, bulk-delete e modificati.',
        toggleId: 'cardLogMessagesToggle',
        targetView: 'settings-logs',
        targetTab: 'log-messages'
    },
    {
        title: 'Log Membri',
        description: 'Cronologia di ingressi, uscite, cambi nickname, ruoli e avatar.',
        toggleId: 'cardLogMembersToggle',
        targetView: 'settings-logs',
        targetTab: 'log-members'
    },
    {
        title: 'Log Moderazione',
        description: 'Registra ban, unban, kick, timeout e warn con moderatore e motivo.',
        toggleId: 'cardLogModerationToggle',
        targetView: 'settings-logs',
        targetTab: 'log-moderation'
    },
    {
        title: 'Log Vocali',
        description: 'Traccia ingressi, uscite, spostamenti e mute/deafen nei canali vocali.',
        toggleId: 'cardLogVoiceToggle',
        targetView: 'settings-logs',
        targetTab: 'log-voice'
    },
    {
        title: 'Log Server & Canali',
        description: 'Registra creazione, modifica ed eliminazione di canali, ruoli e inviti.',
        toggleId: 'cardLogServerToggle',
        targetView: 'settings-logs',
        targetTab: 'log-server'
    },
    {
        title: 'Log Viewer',
        description: 'Consulta, cerca e filtra in tempo reale tutti gli eventi registrati.',
        buttonLabel: 'Apri',
        targetView: 'settings-logs',
        targetTab: 'log-viewer'
    }
];