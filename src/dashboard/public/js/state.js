window.App = window.App || {};

window.App.state = {
    currentGuildId: '',
    selectedAutoRoleIds: []
};

window.App.el = {
    // Status & sidebar
    statusEl: document.getElementById('status'),
    tagEl: document.getElementById('tag'),
    guildsEl: document.getElementById('guilds'),
    pingEl: document.getElementById('ping'),
    sidebarStatusEl: document.getElementById('sidebar-status'),
    sidebarTagEl: document.getElementById('sidebar-tag'),

    // Lingua
    languageSelect: document.getElementById('languageSelect'),
    langDropdown: document.getElementById('langDropdown'),
    langCurrent: document.getElementById('langCurrent'),
    langCurrentFlag: document.getElementById('langCurrentFlag'),
    langCurrentLabel: document.getElementById('langCurrentLabel'),
    langMenuItems: document.querySelectorAll('#langMenu li'),

    // Server
    guildSelect: document.getElementById('guildSelect'),
    guildDropdown: document.getElementById('guildDropdown'),
    guildCurrent: document.getElementById('guildCurrent'),
    guildCurrentLabel: document.getElementById('guildCurrentLabel'),
    guildMenu: document.getElementById('guildMenu'),

    // Controlli bot
    btnInviteBot: document.getElementById('btnInviteBot'),
    btnPauseBot: document.getElementById('btnPauseBot'),
    btnRestartBot: document.getElementById('btnRestartBot'),
    btnShutdownBot: document.getElementById('btnShutdownBot'),

    // Toggle card (Gestione Server)
    cardWelcomeToggle: document.getElementById('cardWelcomeToggle'),
    cardGoodbyeToggle: document.getElementById('cardGoodbyeToggle'),
    cardDmToggle: document.getElementById('cardDmToggle'),
    cardAutoRoleToggle: document.getElementById('cardAutoRoleToggle'),
    cardReactionRolesToggle: document.getElementById('cardReactionRolesToggle'),

    // Welcome
    welcomeEnabledEl: document.getElementById('welcomeEnabled'),
    welcomeChannelIdEl: document.getElementById('welcomeChannelId'),
    welcomeMessageEl: document.getElementById('welcomeMessage'),
    welcomeSendCardEl: document.getElementById('welcomeSendCard'),
    welcomeCardTitleEl: document.getElementById('welcomeCardTitle'),
    welcomeCardColorEl: document.getElementById('welcomeCardColor'),

    // Goodbye
    goodbyeEnabledEl: document.getElementById('goodbyeEnabled'),
    goodbyeChannelIdEl: document.getElementById('goodbyeChannelId'),
    goodbyeMessageEl: document.getElementById('goodbyeMessage'),

    // DM
    dmEnabledEl: document.getElementById('dmEnabled'),
    dmWelcomeEnabledEl: document.getElementById('dmWelcomeEnabled'),
    dmWelcomeMessageEl: document.getElementById('dmWelcomeMessage'),

    // Auto-Role
    autoRoleEnabledEl: document.getElementById('autoRoleEnabled'),
    autoRoleIgnoreBotsEl: document.getElementById('autoRoleIgnoreBots'),
    autoRoleListEl: document.getElementById('autoRoleList'),

    // Reaction Roles
    reactionRolesEnabledEl: document.getElementById('reactionRolesEnabled'),

    // Dropdown canali Welcome / Goodbye
    welcomeChannelDropdown: document.getElementById('welcomeChannelDropdown'),
    welcomeChannelCurrent: document.getElementById('welcomeChannelCurrent'),
    welcomeChannelLabel: document.getElementById('welcomeChannelLabel'),
    welcomeChannelMenu: document.getElementById('welcomeChannelMenu'),

    goodbyeChannelDropdown: document.getElementById('goodbyeChannelDropdown'),
    goodbyeChannelCurrent: document.getElementById('goodbyeChannelCurrent'),
    goodbyeChannelLabel: document.getElementById('goodbyeChannelLabel'),
    goodbyeChannelMenu: document.getElementById('goodbyeChannelMenu'),

    // Logs
    cardLogMessagesToggle: document.getElementById('cardLogMessagesToggle'),
    cardLogMembersToggle: document.getElementById('cardLogMembersToggle'),
    cardLogModerationToggle: document.getElementById('cardLogModerationToggle'),
    cardLogVoiceToggle: document.getElementById('cardLogVoiceToggle'),
    cardLogServerToggle: document.getElementById('cardLogServerToggle'),

    logMessagesEnabledEl: document.getElementById('logMessagesEnabled'),
    logMessagesChannelIdEl: document.getElementById('logMessagesChannelId'),
    logMembersEnabledEl: document.getElementById('logMembersEnabled'),
    logMembersChannelIdEl: document.getElementById('logMembersChannelId'),
    logModerationEnabledEl: document.getElementById('logModerationEnabled'),
    logModerationChannelIdEl: document.getElementById('logModerationChannelId'),
    logVoiceEnabledEl: document.getElementById('logVoiceEnabled'),
    logVoiceChannelIdEl: document.getElementById('logVoiceChannelId'),
    logServerEnabledEl: document.getElementById('logServerEnabled'),
    logServerChannelIdEl: document.getElementById('logServerChannelId'),

    logMessagesChannelDropdown: document.getElementById('logMessagesChannelDropdown'),
    logMessagesChannelCurrent: document.getElementById('logMessagesChannelCurrent'),
    logMessagesChannelLabel: document.getElementById('logMessagesChannelLabel'),
    logMessagesChannelMenu: document.getElementById('logMessagesChannelMenu'),

    logMembersChannelDropdown: document.getElementById('logMembersChannelDropdown'),
    logMembersChannelCurrent: document.getElementById('logMembersChannelCurrent'),
    logMembersChannelLabel: document.getElementById('logMembersChannelLabel'),
    logMembersChannelMenu: document.getElementById('logMembersChannelMenu'),

    logModerationChannelDropdown: document.getElementById('logModerationChannelDropdown'),
    logModerationChannelCurrent: document.getElementById('logModerationChannelCurrent'),
    logModerationChannelLabel: document.getElementById('logModerationChannelLabel'),
    logModerationChannelMenu: document.getElementById('logModerationChannelMenu'),

    logVoiceChannelDropdown: document.getElementById('logVoiceChannelDropdown'),
    logVoiceChannelCurrent: document.getElementById('logVoiceChannelCurrent'),
    logVoiceChannelLabel: document.getElementById('logVoiceChannelLabel'),
    logVoiceChannelMenu: document.getElementById('logVoiceChannelMenu'),

    logServerChannelDropdown: document.getElementById('logServerChannelDropdown'),
    logServerChannelCurrent: document.getElementById('logServerChannelCurrent'),
    logServerChannelLabel: document.getElementById('logServerChannelLabel'),
    logServerChannelMenu: document.getElementById('logServerChannelMenu'),

    // Bottoni salvataggio & toast
    saveBtn: document.getElementById('saveBtn'),
    saveLogsBtn: document.getElementById('saveLogsBtn'),
    toastEl: document.getElementById('toast'),

    // Anteprima Discord
    dpMessage: document.getElementById('dpMessage'),
    dpCard: document.getElementById('dpCard'),
    dpCardTitle: document.getElementById('dpCardTitle'),
    dpCardAvatar: document.querySelector('.dp-card-avatar'),
    dpBotName: document.getElementById('dpBotName')
};