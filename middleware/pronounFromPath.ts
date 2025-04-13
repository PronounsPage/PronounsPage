import { defineNuxtRouteMiddleware, useNuxtApp } from 'nuxt/app';

import { buildPronoun } from '~/src/buildPronoun.ts';
import { loadPronounLibrary } from '~/src/data.ts';

export default defineNuxtRouteMiddleware(async (to) => {
    const { $translator: translator } = useNuxtApp();
    const config = useConfig();

    let path = to.path.replace(/^\//, '');
    if (config.pronouns.prefix) {
        if (!path.startsWith(config.pronouns.prefix)) {
            return;
        }
        path = path.substring(config.pronouns.prefix.length);
    }
    const key = decodeURIComponent(path.replace(/\/$/, ''));

    const pronounLibrary = await loadPronounLibrary(config);
    const pronouns = pronounLibrary.pronouns;

    to.meta.pronoun = buildPronoun(pronouns, key, config, translator) ?? undefined;

    if (to.meta.pronoun === undefined) {
        return abortNavigation();
    }
});
