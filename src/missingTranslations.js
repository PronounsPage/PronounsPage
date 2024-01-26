import { deepGet, deepListKeys } from './helpers.js';

export function listMissingTranslations(translations, baseTranslations, config) {
    const expectedTranslations = [...deepListKeys(baseTranslations)];

    return expectedTranslations.filter((k) => {
        function keyMatches(...pats) {
            for (const pat of pats) {
                if (pat.endsWith('.')) {
                    if (k.startsWith(pat)) {
                        return true;
                    }
                } else {
                    if (k === pat) {
                        return true;
                    }
                }
            }
            return false;
        }

        function has(k) {
            return deepGet(translations, k) !== undefined;
        }

        if (has(k)) {
            return false;
        }

        // FAQ entries are fully customizable for a language version.
        if (keyMatches('faq.')) {
            return false;
        }

        // optional keys
        if (keyMatches(
            'home.welcome',
            'contact.faq',
            'contact.technical',
            'contact.hate',
            'contact.team.extra',
            'contact.team.join.',
            'user.login.help',
        )) {
            return false;
        }

        if (!has('home.welcome') && keyMatches('home.intro')) {
            return false;
        }

        if (!config.pronouns.enabled && keyMatches(
            'pronouns.',
            'home.header',
            'home.headerLong',
            'home.pronouns',
            'home.generator.',
            'profile.pronouns',
            'profile.pronounsInfo',
            'profile.pronounsNotFound',
            'profile.share.pronouns',
        )) {
            return false;
        }

        if (!config.pronouns.slashes && keyMatches('pronouns.slashes.')) {
            return false;
        }

        if (!config.pronouns.plurals && keyMatches(
            'pronouns.plural',
            'pronouns.slashes.plural',
            'pronouns.slashes.pluralHonorific',
        )) {
            return false;
        }

        if (!config.pronouns.honorifics && keyMatches('pronouns.slashes.pluralHonorific')) {
            return false;
        }

        if (!config.pronouns.comprehensive && keyMatches('pronouns.comprehensive.')) {
            return false;
        }

        if (!config.links.enabled && keyMatches('links.')) {
            return false;
        }

        if (!config.sources.enabled && keyMatches('sources.')) {
            return false;
        }

        if (!config.nouns.enabled && keyMatches('nouns.')) {
            return false;
        }

        if (!config.terminology.enabled && keyMatches('terminology.')) {
            return false;
        }

        if (!config.calendar?.enabled && keyMatches('calendar.')) {
            return false;
        }

        return true;
    });
}
