import { defineStore } from 'pinia';

import type { AdsInternal } from '#shared/ads.ts';
import type { Day } from '#shared/calendar/helpers.ts';
import { buildDict } from '#shared/helpers.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { Account, User } from '#shared/user.ts';
import { parseUserJwt } from '~/src/auth.ts';

export interface RootState {
    token: string | null;
    user: User | null;
    preToken: string | null;
    highlightedMorphemes: Set<string>;
    lightboxUrl: string | null;
    selectedDay: Day | null;
    darkMode: boolean;
    translationModeVisible: boolean;
    translationMode: boolean;
    translationChanges: Record<string, string | string[]>;
    adsVisible: boolean;
    adPlaceholdersVisible: boolean;
    reducedItems: boolean;
    accounts: Record<string, Account>;
    adsInternal: AdsInternal;
}

export const useMainStore = defineStore('main', {
    state: (): RootState => ({
        token: null,
        user: null,
        preToken: null,
        highlightedMorphemes: new Set(),
        lightboxUrl: null,
        selectedDay: null,
        darkMode: false,
        translationModeVisible: false,
        translationMode: false,
        translationChanges: {},
        adsVisible: false,
        adPlaceholdersVisible: false,
        adsInternal: {},
        reducedItems: false,
        accounts: {},
    }),
    actions: {
        async setToken(token: string | null) {
            if (!token) {
                this.token = null;
                this.user = null;
                return;
            }

            const user = await parseUserJwt(token, useConfig().locale);

            if (user && user.mfaRequired) {
                this.preToken = token;
            }

            if (user && user.authenticated) {
                this.preToken = null;
                this.token = token;
                this.user = user;
                return;
            }

            this.token = null;
            this.user = null;
        },
        cancelMfa() {
            this.preToken = null;
        },
        highlightMorphemes(morphemes: Set<string>) {
            this.highlightedMorphemes = morphemes;
        },
        setDarkMode(isDark: boolean) {
            this.darkMode = isDark;
        },
        showTranslationMode() {
            this.translationModeVisible = true;
        },
        translationInit() {
            this.translationMode = true;
        },
        translationCommit() {
            this.translationMode = false;
            this.translationChanges = {};
        },
        translationAbort() {
            this.translationMode = false;
            this.translationChanges = {};
        },
        translationPause() {
            this.translationMode = false;
        },
        translate({ translator, key, newValue }: { translator: Translator; key: string; newValue: string | string[] }) {
            if (newValue !== translator.get(key, false, false)) {
                const translationChanges = { ...this.translationChanges };
                translationChanges[key] = newValue;
                this.translationChanges = translationChanges;
            } else {
                this.translationChanges = buildDict(function* (that) {
                    for (const k in that) {
                        if (!Object.hasOwn(that, k)) {
                            continue;
                        }
                        if (k !== key) {
                            yield [k, that[k]];
                        }
                    }
                }, this.translationChanges);
            }
        },
        restoreTranslations(translations: Record<string, string>) {
            if (translations) {
                this.translationMode = true;
                this.translationChanges = translations;
            } else {
                this.translationMode = false;
                this.translationChanges = {};
            }
        },
        setAdsVisibility(visible: boolean) {
            this.adsVisible = visible;

        },
        toggleAdPlaceholdersVisible(this) {
            this.adPlaceholdersVisible = !this.adPlaceholdersVisible;
        },
        setAdsInternal(adsInternal: AdsInternal) {
            this.adsInternal = adsInternal;
        },
        setReducedItems(value: boolean) {
            this.reducedItems = value;
        },
        setAccounts(accounts: Record<string, Account>) {
            this.accounts = accounts;
        },
    },
});
