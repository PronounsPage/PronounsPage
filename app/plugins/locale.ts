import { DateTime, Settings } from 'luxon';

import buildLocaleList from '#shared/buildLocaleList.ts';
import { buildDict } from '#shared/helpers.ts';
import { Translator } from '#shared/translations/translator.ts';
import { loadConfig, loadTranslations } from '~~/app/src/data.ts';
import baseTranslations from '~~/locale/_base/translations.suml';

declare module '#app' {
    interface NuxtApp {
        $t(key: string, params?: Record<string, string | number>): string;
    }
}

declare module 'vue' {
    interface ComponentCustomProperties {
        $t(key: string, params?: Record<string, string | number>): string;
    }
}

export default defineNuxtPlugin({
    enforce: 'pre',
    async setup() {
        const [config, translations] = await Promise.all([loadConfig(), loadTranslations()]);

        const translator = new Translator(translations, baseTranslations, config);
        const t = (key: string, params?: Record<string, string | number>): string => translator.translate(key, params);
        const tl = (key: string, params?: Record<string, string | number>): string[] => translator.translateList(key, params);
        const te = (key: string, fallback = false): boolean => {
            if (translator.has(key)) {
                return true;
            }
            if (fallback && translator.hasFallback(key)) {
                return true;
            }
            return false;
        };

        const locales = buildDict(function* () {
            const locales = buildLocaleList(config.locale);
            for (const locale of locales) {
                if (config.locale !== '_' || locale.code !== '_') {
                    yield [locale.code, locale];
                }
            }
        });

        try {
            Settings.defaultLocale = config.intlLocale || config.locale;
            DateTime.now().toFormat('y-MM-dd HH:mm'); // test if locale is supported by luxon
        } catch {
            Settings.defaultLocale = 'en';
        }

        return {
            provide: {
                // identifier must be different to config because it is already reserved for Nuxt runtime config
                localeConfig: config,
                translator,
                t,
                tl,
                te,
                locales,
            },
        };
    },
});
