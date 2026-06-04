import type { RouteMeta, RouteRecordRaw } from 'vue-router';

import type { NounConvention } from '#shared/nouns.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import type { Config } from '~~/locale/config.ts';

declare global {
    var originalRoutes: readonly RouteRecordRaw[];
}

interface TranslatedRoute {
    paths: string[];
    meta?: RouteMeta;
}

declare module 'nuxt/app' {
    interface PageMeta {
        translatedPaths?: (config: Config) => string[] | Record<string, TranslatedRoute>;
    }
}

declare module 'vue-router' {
    interface RouteMeta {
        headerCategory?: string;
        pronoun?: PronounOrInterchangeablePronoun;
        nounConvention?: WithKey<NounConvention>;
    }
}
