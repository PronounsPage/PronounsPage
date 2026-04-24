import type { LocaleCode } from '~~/locale/locales.ts';

export const invalidateCache = async (name: string, key: string = 'default') => {
    // https://nitro.unjs.io/guide/cache#cache-keys-and-invalidation
    await useStorage('cache').removeItem(`nitro:functions:${name}:${key}.json`);
};

export const invalidateCacheKind = async (kind: 'sources' | 'nouns' | 'terms' | 'inclusive', locale: LocaleCode) => {
    await Promise.all([
        invalidateCache(kind, locale),
        invalidateCache('search', `${locale}:${kind.replace(/s$/, '')}`),
    ]);
};
