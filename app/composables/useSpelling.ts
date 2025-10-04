import { useCookie } from 'nuxt/app';
import type { NuxtApp } from 'nuxt/app';

import useConfig from './useConfig.ts';

import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { escapeHtml } from '#shared/helpers.ts';
import { useMainStore } from '~/store/index.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

declare global {
    interface Window {
        toShavian?(text: string): string;
    }
}

interface Spelling {
    apply: (text: string) => string;
    wrapperClass?: string;
}

const spellings: Partial<Record<LocaleCode, Record<string, (app: NuxtApp) => Promise<Spelling>>>> = {
    zh: {
        simplified: async () => {
            const { convertToSimplifiedChinese } = await import('zh_cn_zh_tw');
            return {
                apply: (text) => {
                    return convertToSimplifiedChinese(text);
                },
            };
        },
    },
    pl: {
        futurysci: async () => {
            const futurus = (await import('avris-futurus')).default;
            return {
                apply: (text) => {
                    return futurus.futuriseText(text);
                },
            };
        },
        caron: async () => {
            return {
                apply: (text) => {
                    // https://www.reddit.com/r/linguisticshumor/comments/1lqrhro/seriously_why_dont_we_have_%C4%8D_%C5%99_%C5%A1_and_%C5%BE_instead_of/
                    return text
                        .replaceAll('cz', 'č').replaceAll('rz', 'ř').replaceAll('sz', 'š').replaceAll('ż', 'ž')
                        .replaceAll('Cz', 'Č').replaceAll('Rz', 'Ř').replaceAll('sz', 'Š').replaceAll('ż', 'Ž');
                },
            };
        },
    },
    en: {
        shavian: async (app) => {
            await Promise.all([
                app.$loadStylesheet('shavian', 'https://fonts.googleapis.com/css2?family=Noto+Sans+Shavian&display=swap'),
                app.$loadScript('shavian', 'https://unpkg.com/to-shavian@0.3.1/dist/index.js'),
            ]);
            return {
                apply: (text) => {
                    return text.replace(/(<[^>]*>)|([^<]+)/g, (match, htmlTag, text) => {
                        if (htmlTag) {
                            return htmlTag;
                        }

                        return window.toShavian ? window.toShavian(text) : text;
                    });
                },
                wrapperClass: 'shavian',
            };
        },
    },
    hbs: {
        cyrillic: async () => {
            const { hbsLatinToCyrillic } = await import('~~/locale/hbs/script.ts');
            return {
                apply: (text) => {
                    return hbsLatinToCyrillic(text);
                },
            };
        },
    },
    tok: {
        sitelen: async () => {
            return {
                apply: (text) => text,
                wrapperClass: 'sitelen',
            };
        },
    },
};

export default () => {
    const app = useNuxtApp();
    const config = useConfig();
    const store = useMainStore();
    const spellingCookie = useCookie('spelling', longtimeCookieSetting);

    const setSpelling = (spelling: string): void => {
        store.setSpelling(spelling);
        spellingCookie.value = store.spelling;
    };

    const spelling = ref<Spelling | undefined>();

    watchEffect(async () => {
        if (!store.spelling || !spellings[config.locale]?.[store.spelling]) {
            spelling.value = undefined;
            return;
        }
        spelling.value = await spellings[config.locale]![store.spelling](app);
    });

    return {
        handleSpelling: (text: string): string => {
            if (!spelling.value) {
                return text;
            }
            return spelling.value.apply(text);
        },
        wrapperClass: computed((): string | undefined => {
            return spelling.value?.wrapperClass;
        }),
        convertName(name: string): string {
            if (config.locale === 'tok') {
                const m = name.match(/^jan (.+?) \(((?:[mnptkswlj]?[iueoa][mn]? ?)+)\)$/i);
                if (!m) {
                    return escapeHtml(name);
                }

                if (store.spelling === 'sitelen') {
                    return `jan <span class="cartouche">${escapeHtml(m[2])}</span>`;
                }

                return `jan ${escapeHtml(m[1])}`;
            }

            return escapeHtml(name);
        },
        setSpelling,
    };
};
