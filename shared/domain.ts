import buildLocaleList from '#shared/buildLocaleList.ts';
import localeDescriptions from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export const getLocaleUrls = (domainBase: string | undefined): Record<LocaleCode, string> => {
    if (domainBase) {
        return Object.fromEntries([
            ['_', domainBase.replace('{locale}', '')
                .replace('/.', '/')
                .replace('-.', '.')],
            ['no', domainBase.replace('{locale}', 'no')],
            ...localeDescriptions.map((localeDescription) => {
                return [localeDescription.code, domainBase.replace('{locale}', localeDescription.code)];
            }),
        ]);
    }
    return Object.fromEntries([
        ['_', 'https://pronouns.page'],
        ['no', 'https://no.pronouns.page'],
        ...localeDescriptions.map((localeDescription) => {
            return [localeDescription.code, localeDescription.url];
        }),
    ]);
};

export const getUrlForLocaleBase = (locale: LocaleCode, domainBase: string) => {
    return getLocaleUrls(domainBase)[locale];
};

export const getUrlsForAllLocalesBase = (
    locale: LocaleCode,
    includeUnpublished: boolean = false,
    domainBase: string,
) => {
    const locales = buildLocaleList(locale, includeUnpublished);
    const urls = getLocaleUrls(domainBase);

    return locales.map((locale) => urls[locale.code]);
};

export const getLocaleForUrlBase = (url: URL, domainBase: string): LocaleCode | undefined => {
    const match = Object.entries(getLocaleUrls(domainBase)).find(([_, origin]) => url.origin === origin);
    if (!match) {
        return undefined;
    }
    return match[0] as LocaleCode;
};
