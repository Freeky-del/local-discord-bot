const express = require('express');
const path = require('path');
const fs = require('fs');

// Legge l'oggetto dentro i18n.js
function readI18n(i18nPath) {
    if (!fs.existsSync(i18nPath)) return {};
    const content = fs.readFileSync(i18nPath, 'utf-8');
    const match = content.match(/window\.DASHBOARD_TRANSLATIONS\s*=\s*(\{[\s\S]*\})\s*;?/);
    if (!match) return {};
    try {
        return JSON.parse(match[1]);
    } catch {
        return {};
    }
}

// Salva l'oggetto aggiornato dentro i18n.js
function writeI18n(i18nPath, data) {
    const fileContent = `window.DASHBOARD_TRANSLATIONS = ${JSON.stringify(data, null, 4)};\n`;
    fs.writeFileSync(i18nPath, fileContent, 'utf-8');
}

// Traduce un testo dall'italiano alla lingua scelta (senza API key)
async function translateText(text, targetLang) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // Unisce i segmenti restituiti da Google Translate
    return data[0].map(part => part[0]).join('');
}

function startDashboard(client) {
    const app = express();
    const port = process.env.PORT || 3000;
    const configPath = path.join(__dirname, '../config.json');
    const i18nPath = path.join(__dirname, 'public', 'i18n.js');

    app.use(express.json({ limit: '1mb' }));
    app.use(express.static(path.join(__dirname, 'public')));

    // Stato del bot
    app.get('/api/status', (req, res) => {
        res.json({
            online: client.isReady(),
            tag: client.user ? client.user.tag : null,
            ping: client.ws.ping,
            guilds: client.guilds.cache.size,
            uptime: Math.floor(client.uptime / 1000) || 0
        });
    });

    // Legge la configurazione
    app.get('/api/config', (req, res) => {
        try {
            const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
            res.json(data);
        } catch {
            res.status(500).json({ error: 'Impossibile leggere config.json' });
        }
    });

    // Salva la configurazione
    app.post('/api/config', (req, res) => {
        try {
            fs.writeFileSync(configPath, JSON.stringify(req.body, null, 4), 'utf-8');
            res.json({ success: true });
        } catch {
            res.status(500).json({ error: 'Impossibile salvare config.json' });
        }
    });

    // Auto-traduzione e salvataggio dentro i18n.js
    app.post('/api/translate', async (req, res) => {
        try {
            const { lang, texts } = req.body;
            if (!lang || lang === 'it' || !Array.isArray(texts)) {
                return res.json({ lang, translations: {} });
            }

            const i18nData = readI18n(i18nPath);
            if (!i18nData[lang]) i18nData[lang] = {};

            // Filtra solo i testi non ancora tradotti in i18n.js
            const missing = [...new Set(texts)].filter(t => t && !i18nData[lang][t]);

            if (missing.length > 0) {
                console.log(`[I18N] Traduzione automatica di ${missing.length} frasi in "${lang}"...`);
                const separator = '\n|||---\n';
                const langCode = lang === 'zh' ? 'zh-CN' : lang;

                try {
                    // Una sola chiamata HTTP per tradurre tutte le frasi insieme!
                    const joined = missing.join(separator);
                    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(langCode)}&dt=t&q=${encodeURIComponent(joined)}`;
                    const tRes = await fetch(url);
                    if (!tRes.ok) throw new Error(`HTTP ${tRes.status}`);
                    const data = await tRes.json();
                    const fullTranslated = data[0].map(part => part[0]).join('');
                    const parts = fullTranslated.split(/\s*\|\|\|---\s*/);

                    if (parts.length === missing.length) {
                        missing.forEach((orig, i) => {
                            i18nData[lang][orig] = parts[i].trim();
                        });
                    } else {
                        throw new Error('Numero di segmenti non corrispondente');
                    }
                } catch (err) {
                    console.warn(`[I18N] Fallback batch parallelo (${err.message})...`);
                    await Promise.all(
                        missing.map(async (text) => {
                            try {
                                i18nData[lang][text] = await translateText(text, lang);
                            } catch {
                                i18nData[lang][text] = text;
                            }
                        })
                    );
                }

                writeI18n(i18nPath, i18nData);
                console.log(`[I18N] File i18n.js aggiornato per "${lang}"!`);
            }

            res.json({ lang, translations: i18nData[lang] });
        } catch (err) {
            console.error('[I18N] Errore:', err);
            res.status(500).json({ error: 'Errore durante la traduzione automatica' });
        }
    });

    app.listen(port, '127.0.0.1', () => {
        console.log(`[DASHBOARD] Attiva su http://127.0.0.1:${port}`);
    });
}

module.exports = startDashboard;