import futurus from 'avris-futurus';
import { useCookie } from 'nuxt/app';
import zhConverter from 'zh_cn_zh_tw';

import { longtimeCookieSetting } from '../src/cookieSettings.ts';
import { escapeHtml } from '../src/helpers.ts';
import { useMainStore } from '../store/index.ts';

import useConfig from './useConfig.ts';

declare global {
    interface Window {
        toShavian?(text: string): string;
    }
}

// TODO move to a separate file
/* eslint-disable */
const HBS_LATIN_TO_CYRILLIC: Record<string, string> = {
    'A':    'А',
    'a':    'а',
    'B':    'Б',
    'b':    'б',
    'C':    'Ц',
    'c':    'ц',
    'Č':    'Ч',
    'č':    'ч',
    'Ć':    'Ћ',
    'ć':    'ћ',
    'D':    'Д',
    'd':    'д',
    'Dž':   'Џ',
    'dž':   'џ',
    'Đ':    'Ђ',
    'đ':    'ђ',
    'E':    'Е',
    'e':    'е',
    'F':    'Ф',
    'f':    'ф',
    'G':    'Г',
    'g':    'г',
    'H':    'Х',
    'h':    'х',
    'I':    'И',
    'i':    'и',
    'J':    'Ј',
    'j':    'ј',
    'K':    'К',
    'k':    'к',
    'L':    'Л',
    'l':    'л',
    'Lj':   'Љ',
    'lj':   'љ',
    'M':    'М',
    'm':    'м',
    'N':    'Н',
    'n':    'н',
    'Nj':   'Њ',
    'nj':   'њ',
    'O':    'О',
    'o':    'о',
    'P':    'П',
    'p':    'п',
    'R':    'Р',
    'r':    'р',
    'S':    'С',
    's':    'с',
    'Š':    'Ш',
    'š':    'ш',
    'T':    'Т',
    't':    'т',
    'U':    'У',
    'u':    'у',
    'V':    'В',
    'v':    'в',
    'Z':    'З',
    'z':    'з',
    'Ž':    'Ж',
    'ž':    'ж',
};
/* eslint-enable */

const hbsLatinToCyrillic = (str: string): string => {
    let result = '';
    let i = 0;

    while (i < str.length) {
        if (i + 1 < str.length) {
            // check for digraphs
            const digraph = str.substring(i, i + 2);
            if (HBS_LATIN_TO_CYRILLIC.hasOwnProperty(digraph)) {
                result += HBS_LATIN_TO_CYRILLIC[digraph];
                i += 2;
                continue;
            }
        }

        const char = str[i];
        if (HBS_LATIN_TO_CYRILLIC.hasOwnProperty(char)) {
            result += HBS_LATIN_TO_CYRILLIC[char];
        } else {
            result += char;
        }

        i++;
    }

    return result;
};

export default () => {
    const config = useConfig();
    const store = useMainStore();
    const spellingCookie = useCookie('spelling', longtimeCookieSetting);

    return {
        handleSpelling(str: string): string {
            if (config.locale === 'zh' && store.spelling === 'simplified') {
                return zhConverter.convertToSimplifiedChinese(str);
            }

            if (config.locale === 'pl' && store.spelling === 'futurysci') {
                return futurus.futuriseText(str);
            }

            if (config.locale === 'en' && store.spelling === 'shavian') {
                if (typeof window === 'undefined' || !window.toShavian) {
                    this.setSpelling(''); // dependencies not loaded, disable
                    return str;
                }

                const shavian = str.replace(/(<[^>]*>)|([^<]+)/g, (match, htmlTag, text) => {
                    if (htmlTag) {
                        return htmlTag;
                    }

                    return window.toShavian!(text);
                });

                return `<span class="shavian">${shavian}</span>`;
            }

            if (config.locale === 'tok' && store.spelling === 'sitelen') {
                return `<span class="sitelen">${str}</span>`;
            }

            if (config.locale === 'hbs' && store.spelling === 'cyrillic') {
                return hbsLatinToCyrillic(str);
            }

            return str;
        },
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
        setSpelling(spelling: string): void {
            store.setSpelling(spelling);
            spellingCookie.value = store.spelling;
        },
    };
};
