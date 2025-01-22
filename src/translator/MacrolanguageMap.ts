import type { LocaleKey, LocaleDataRecord } from './types.ts';

/**
 * A macrolanguage grouping: the macrolanguage plus its individual languages.
 */
export type MacrolanguageGroup = {
    macrolanguage: LocaleKey;
    individualLanguages: LocaleKey[];
};

/**
 * Maps individual locales to their macrolanguage and vice versa.
 */
export class MacrolanguageMap {
    #individualToMacro: Map<LocaleKey, LocaleKey>;
    #macroToIndividuals: Map<LocaleKey, Set<LocaleKey>>;

    /**
     * Create a new macrolanguage map from the given locale data.
     *
     * @param locales The locale data to create the map from.
     */
    constructor(locales: LocaleDataRecord) {
        this.#individualToMacro = new Map();
        this.#macroToIndividuals = new Map();

        for (const [localeKey, { config: { macrolanguage } }] of Object.entries(locales)) {
            if (!macrolanguage?.languages?.length) {
                continue;
            }
            for (const { code } of macrolanguage.languages) {
                this.#individualToMacro.set(code, localeKey);

                const individualLocales =
                    this.#macroToIndividuals.get(localeKey) || new Set();

                individualLocales.add(code);
                this.#macroToIndividuals.set(localeKey, individualLocales);
            }
        }
    }

    /**
     * Get the macrolanguage group for a given locale. If the locale is not a
     * macrolanguage or a language that is part of a macrolanguage, returns
     * `undefined`.
     *
     * @param locale The locale to get the macrolanguage group for. Can be the
     * macrolanguage itself or an individual language.
     */
    getGroup(locale: LocaleKey): MacrolanguageGroup | undefined {
        const macrolanguage = this.#macroToIndividuals.has(locale)
            ? locale
            : this.#individualToMacro.get(locale);

        if (!macrolanguage) {
            return undefined;
        }

        return {
            macrolanguage,
            individualLanguages: Array.from(
                this.#macroToIndividuals.get(macrolanguage) || [],
            ),
        };
    }
}
