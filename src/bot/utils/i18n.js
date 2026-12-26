const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../../config.json');
const i18nPath = path.join(__dirname, '../../dashboard/public/i18n.js');

function getCurrentLang() {
    if (!fs.existsSync(configPath)) return 'it';
    try {
        const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        return data.language || 'it';
    } catch {
        return 'it';
    }
}

function readI18nCache() {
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

function writeI18nCache(data) {
    const fileContent = `window.DASHBOARD_TRANSLATIONS = ${JSON.stringify(data, null, 4)};\n`;
    fs.writeFileSync(i18nPath, fileContent, 'utf-8');
}

async function fetchTranslate(text, targetLang) {
    const langCode = targetLang === 'zh' ? 'zh-CN' : targetLang;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(langCode)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data[0].map(part => part[0]).join('');
}

// Traduce un array di testi in una sola chiamata e salva nella cache condivisa
async function translateBatch(texts, targetLang = getCurrentLang()) {
    if (!targetLang || targetLang === 'it' || !Array.isArray(texts) || texts.length === 0) {
        return texts;
    }

    const cache = readI18nCache();
    cache[targetLang] = cache[targetLang] || {};

    const unique = [...new Set(texts.filter(Boolean))];
    const missing = unique.filter(t => !cache[targetLang][t]);

    if (missing.length > 0) {
        const separator = '\n|||---\n';
        try {
            const full = await fetchTranslate(missing.join(separator), targetLang);
            const parts = full.split(/\s*\|\|\|---\s*/);
            if (parts.length === missing.length) {
                missing.forEach((orig, i) => {
                    cache[targetLang][orig] = parts[i].trim();
                });
            } else {
                throw new Error('Segment count mismatch');
            }
        } catch {
            await Promise.all(
                missing.map(async (text) => {
                    try {
                        cache[targetLang][text] = await fetchTranslate(text, targetLang);
                    } catch {
                        cache[targetLang][text] = text;
                    }
                })
            );
        }
        writeI18nCache(cache);
    }

    return texts.map(t => (t && cache[targetLang][t]) ? cache[targetLang][t] : t);
}

// Traduce una singola stringa
async function t(text, targetLang = getCurrentLang()) {
    if (!text || !targetLang || targetLang === 'it') return text;
    const [translated] = await translateBatch([text], targetLang);
    return translated || text;
}

module.exports = { getCurrentLang, translateBatch, t };