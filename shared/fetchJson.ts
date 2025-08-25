const cache = new Map<string, any>();
const inflight = new Map<string, Promise<any>>();

const getLocaleUrl = (locale: string) => {
    // TODO import
    return 'http://pl.localhost:3000';
}

const doFetchJsonCached = async (locale: string, filename: string) => {
    const k = `${locale}:${filename}`;
    if (cache.has(k)) { return cache.get(k); }
    if (inflight.has(k)) { return inflight.get(k)!; }

    const p = (async () => {
        const data = await $fetch(`${getLocaleUrl(locale)}/api/docs/${filename}`);
        cache.set(k, data);
        inflight.delete(k);
        return data;
    })().catch(err => {
        inflight.delete(k);
        throw err;
    });

    inflight.set(k, p);
    return p;
}

export const fetchJson = async (locale: string, filename: string, key: string) => {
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
    for (let part of key.replace(/\\\./g, '£').split('.')) {
        part = part.replace(/&#39;/g, '\'').replace(/£/g, '.');
        c = c[part];
        if (c === undefined) {
            throw `item "${part}" is undefined (file ${filename})`;
        }
    }
    if (typeof c === 'number') {
        if (absolute) {
            c = Math.abs(c);
        }
        if (explicitSign && c > 0) {
            c = `+${c}`;
        }
        // TODO make generic
        c = c.toString().replace('.', ',');
    }
    return c;
};
