import { DateTime } from 'luxon';
import { defineNuxtPlugin, useCookie, useRouter } from 'nuxt/app';
import type { Pinia } from 'pinia';
import { decodeTime } from 'ulid';

import { useMainStore } from '~/store/index.ts';
import { useSpellingStore } from '~/store/spelling.ts';
import { loadScript, loadStylesheet } from '~/utils/loadAsset.ts';

declare global {
    interface Window {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        fusetag: any;
    }
}

declare module '#app' {
    interface NuxtApp {
        $loadScript(name: string, src: string, nonce?: string, target?: string): Promise<void>;
        $loadStylesheet(name: string, src: string): Promise<void>;
        $datetime(timestamp: number | string): string;
        $date(timestamp: number | string): string;
        $ulidTime(ulid: string): number;
    }
}

declare module 'vue' {
    interface ComponentCustomProperties {
        $loadScript(name: string, src: string, nonce?: string, target?: string): Promise<void>;
        $loadStylesheet(name: string, src: string): Promise<void>;
        $datetime(timestamp: number | string): string;
        $date(timestamp: number | string): string;
        $ulidTime(ulid: string): number;
    }
}

export default defineNuxtPlugin(async (nuxtApp) => {
    const store = useMainStore(nuxtApp.$pinia as Pinia);
    const translationsCookie = useCookie<Record<string, string>>('translations');
    store.restoreTranslations(translationsCookie.value);
    const translationModeVisibleCookie = useCookie('translationModeVisible');
    if (translationModeVisibleCookie.value) {
        store.showTranslationMode();
    }

    if (import.meta.client) {
        await useSpellingStore(nuxtApp.$pinia as Pinia).loadSpelling();
    }

    const fromTimestamp = (timestamp: number | string): DateTime =>
        typeof timestamp === 'string' ? DateTime.fromISO(timestamp) : DateTime.fromSeconds(timestamp);

    const datetime = (timestamp: number | string): string => {
        return fromTimestamp(timestamp).toFormat('y-MM-dd HH:mm');
    };

    const date = (timestamp: number | string): string => {
        return fromTimestamp(timestamp).toFormat('y-MM-dd');
    };

    const ulidTime = (ulid: string): number => {
        return decodeTime(ulid) / 1000;
    };

    const router = useRouter();
    router.afterEach(() => {
        if (typeof window !== 'undefined' && window.fusetag && window.fusetag.pageInit) {
            window.fusetag.pageInit();
        }
    });

    return {
        provide: {
            loadScript,
            loadStylesheet,
            datetime,
            date,
            ulidTime,
        },
    };
});
