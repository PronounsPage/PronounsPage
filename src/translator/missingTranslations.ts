import type { Config } from '../../locale/config.ts';

const localeSpecificFlagAlt = /flags_alt\.-(.+)-/;

export function listMissingTranslations(
    localeKeys: IterableIterator<string>,
    baseLocaleKeys: IterableIterator<string>,
    config: Config,
): string[] {
    // Compute difference between the expected keys and the actual keys using
    // a Set to avoid duplicates.
    const localeKeySet = new Set(localeKeys);
    const expectedTranslations = new Set<string>();

    for (const key of baseLocaleKeys) {
        if (localeKeySet.has(key) || shouldIgnore(key, localeKeySet, config)) {
            continue;
        }

        expectedTranslations.add(key);
    }

    return Array.from(expectedTranslations);
}

function shouldIgnore(key: string, localeKeys: Set<string>, config: Config): boolean {
    function keyMatches(...paths: string[]): boolean {
        for (const path of paths) {
            if (path.endsWith('.')) {
                if (key.startsWith(path)) {
                    return true;
                }
            } else {
                if (key === path) {
                    return true;
                }
            }
        }
        return false;
    }

    // macrolanguage.* keys are only required for macrolanguage locales
    if (!config.macrolanguage?.enabled && keyMatches('macrolanguage.')) {
        return true;
    }

    // FAQ entries are fully customizable for a language version.
    if (keyMatches('faq.')) {
        return true;
    }

    // disclaimer is only required when optional translations are present for a non-English locale
    if (
        keyMatches('terms.translationDisclaimer') &&
        (
            (
                !localeKeys.has('terms.content') &&
                !localeKeys.has('privacy.content')
            ) ||
            config.locale === 'en'
        )
    ) {
        return true;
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
        'terms.content.',
        'terms.update.',
        'privacy.content.',
        'privacy.consent.',
    )) {
        return true;
    }

    if (!localeKeys.has('home.welcome') && keyMatches('home.intro')) {
        return true;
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
        return true;
    }

    if (
        !config.pronouns.exampleCategories &&
        keyMatches('pronouns.examples.shuffleNamed')
    ) {
        return true;
    }

    if (!config.pronouns.generator?.enabled && keyMatches('home.generator.')) {
        return true;
    }

    if (
        !config.pronouns.generator?.slashes &&
        keyMatches('pronouns.slashes.')
    ) {
        return true;
    }

    if (!config.pronouns.plurals && keyMatches(
        'pronouns.plural',
        'pronouns.slashes.plural',
        'pronouns.slashes.pluralHonorific',
    )) {
        return true;
    }

    if (!config.pronouns.null && keyMatches('pronouns.null.')) {
        return true;
    }

    if ((!config.pronouns.null || !config.pronouns.null.morphemes) &&
        keyMatches('pronouns.null.button', 'pronouns.null.base')) {
        return true;
    }

    if (!config.pronouns.emoji && keyMatches('pronouns.emoji.')) {
        return true;
    }

    if (!config.pronouns.ask && keyMatches('pronouns.ask.')) {
        return true;
    }

    // locale specific flags
    const match = key.match(localeSpecificFlagAlt);
    if (match && match[1] !== config.locale) {
        return true;
    }

    if (
        !config.pronouns.honorifics &&
        keyMatches('pronouns.slashes.pluralHonorific')
    ) {
        return true;
    }

    if (
        !config.pronouns.comprehensive &&
        keyMatches('pronouns.comprehensive.')
    ) {
        return true;
    }

    if (!config.links.enabled && keyMatches('links.')) {
        return true;
    }

    if (!config.sources.enabled && keyMatches('sources.')) {
        return true;
    }

    if (!config.nouns.enabled && keyMatches('nouns.')) {
        return true;
    }

    if (!config.nouns.nonbinary && keyMatches('nouns.nonbinary')) {
        return true;
    }

    if (
        config.nouns.categories?.length === 0 &&
        keyMatches('nouns.categories')
    ) {
        return true;
    }

    if (!config.nouns.templates?.enabled && keyMatches('nouns.template.')) {
        return true;
    }

    if (!config.terminology.enabled && keyMatches('terminology.')) {
        return true;
    }

    if (!config.calendar?.enabled && keyMatches('calendar.')) {
        return true;
    }

    if (
        !config.blog &&
        keyMatches('links.blogLatest', 'links.blogFeed', 'links.blogReact')
    ) {
        return true;
    }

    if (
        config.api === null &&
        keyMatches('profile.header', 'api.example', 'api.query')
    ) {
        return true;
    }

    if (!config.english.enabled && keyMatches('english.')) {
        return true;
    }

    return false;
}
