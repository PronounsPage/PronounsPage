import type { LocaleCode } from '~~/locale/locales.ts';

const cache = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

const doFetchJsonCached = async (locale: LocaleCode, filename: string) => {
    if (cache.has(filename)) {
        return cache.get(filename);
    }
    if (inflight.has(filename)) {
        return inflight.get(filename)!;
    }

    const p = (async () => {
        const data = await $fetch(`/api/docs/${filename}`, { query: { locale } });
        cache.set(filename, data);
        inflight.delete(filename);
        return data;
    })().catch((err: unknown) => {
        inflight.delete(filename);
        throw err;
    });

    inflight.set(filename, p);
    return p;
};

export const fetchJson = async (locale: LocaleCode, filename: string, key: string): Promise<string> => {
    let c = await doFetchJsonCached(locale, filename);

    // terrible conventions, i know… i'm so tired…
    let explicitSign = false;
    let absolute = false;
    if (key.startsWith('@')) {
        explicitSign = true;
        key = key.substring(1);
    }
    if (key.startsWith('^')) {
        absolute = true;
        key = key.substring(1);
    }
    const parts = key.replace(/\\\./g, '£').split('.');
    for (let part of parts) {
        part = part.replace(/&#39;/g, '\'').replace(/£/g, '.');
        c = (c as Record<string, unknown>)[part] as unknown;
        if (c === undefined) {
            throw `item "${part}" is undefined (file ${filename})`;
        }
    }
    if (typeof c === 'number') {
        if (absolute) {
            c = Math.abs(c);
        }
        if (explicitSign && (c as number) > 0) {
            c = `+${c}`;
        }
        // TODO make locale-aware
        c = (c as number).toString().replace('.', ',');
    }
    return c as string;
};
