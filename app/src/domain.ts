import { getUrlForLocaleBase, getUrlsForAllLocalesBase, getLocaleForUrlBase } from '~~/shared/domain.ts';

export const getUrlForLocale = (locale: string, domainBase: string | undefined = undefined) => {
    return getUrlForLocaleBase(locale, domainBase ?? useRuntimeConfig().public.domainBase);
};

export const getUrlsForAllLocales = (
    locale: string,
    includeUnpublished: boolean = false,
    domainBase: string | undefined = undefined,
) => {
    return getUrlsForAllLocalesBase(locale, includeUnpublished, domainBase ?? useRuntimeConfig().public.domainBase);
};

export const getLocaleForUrl = (url: URL): string | undefined => {
    return getLocaleForUrlBase(url, useRuntimeConfig().public.domainBase);
};
