(async () => {
    await window.App.fetchStatus();
    await window.App.loadGuilds();
})();
setInterval(window.App.fetchStatus, 5000);