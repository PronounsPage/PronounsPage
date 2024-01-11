import allLocales from '../locale/locales.js';

export default (current, includeUnpublished = false) => {
    const d = {};
    for (const locale of allLocales) {
        if (locale.published || current === locale.code || includeUnpublished) {
            d[locale.code] = locale;
        }
    }

    // hoist current to top, then published, then unpublished
    const sortedLocales = {};
    if (d[current] !== undefined) {
        sortedLocales[current] = d[current];
    }
    for (const [code, localeConfig] of Object.entries(d)) {
        if (code !== current && localeConfig.published) {
            sortedLocales[code] = localeConfig;
        }
    }
    for (const [code, localeConfig] of Object.entries(d)) {
        if (code !== current && !localeConfig.published) {
            sortedLocales[code] = localeConfig;
        }
    }

    return sortedLocales;
};
