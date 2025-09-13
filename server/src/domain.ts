import { getLocaleForUrlBase, getUrlForLocaleBase, getUrlsForAllLocalesBase } from '#shared/domain.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export const getUrlForLocale = (locale: LocaleCode, domainBase: string | undefined = undefined) => {
    return getUrlForLocaleBase(locale, domainBase ?? useRuntimeConfig().public.domainBase);
};

export const getUrlsForAllLocales = (
    locale: LocaleCode,
    includeUnpublished: boolean = false,
    domainBase: string | undefined = undefined,
) => {
    return getUrlsForAllLocalesBase(locale, includeUnpublished, domainBase ?? useRuntimeConfig().public.domainBase);
};

export const getLocaleForUrl = (url: URL): LocaleCode | undefined => {
    return getLocaleForUrlBase(url, useRuntimeConfig().public.domainBase);
};
