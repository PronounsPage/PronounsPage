import type { H3Event } from 'h3';

export const invalidateCache = async (name: string, key: string = 'default') => {
    // https://nitro.unjs.io/guide/cache#cache-keys-and-invalidation
    await useStorage('cache').removeItem(`nitro:functions:${name}:${key}.json`);
};

export const invalidateCacheKind = async (kind: 'sources' | 'nouns' | 'terms' | 'inclusive', locale: string) => {
    await Promise.all([
        invalidateCache(kind, locale),
        invalidateCache('search', `${locale}:${kind.replace(/s$/, '')}`),
    ]);
};

export const getUserSession = (event: H3Event) => {
    return event.context.session;
};
