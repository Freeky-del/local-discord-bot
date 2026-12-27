(function detectGlassCapability() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ((navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2) return;
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return;
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        if (/swiftshader|llvmpipe|software|basic render|warp/i.test(renderer)) return;
        document.documentElement.classList.add('hw-glass');
    } catch {}
})();

(async () => {
    await window.App.fetchStatus();
    await window.App.loadGuilds();
})();
setInterval(() => {
    if (!document.hidden) window.App.fetchStatus();
}, 5000);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) window.App.fetchStatus();
});