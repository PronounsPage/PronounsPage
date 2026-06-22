<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import sorter from 'avris-sorter';
import { useCookie, useRequestHeaders, useRoute } from 'nuxt/app';

import { ENABLED_ADS_PROVIDERS, prepareAdsInternal } from '#shared/ads.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { LoadScriptError } from '#shared/errors.ts';
import { executeUnlessPrerendering, sha256, PermissionAreas } from '#shared/helpers.ts';
import useConfig from '~/composables/useConfig.ts';
import useDark from '~/composables/useDark.ts';
import useDialogue from '~/composables/useDialogue.ts';
import { useMainStore } from '~/store/index.ts';
import type { LocaleDescription } from '~~/locale/locales.ts';

// no need to be super secure, just a sign that the page is not public
const TESTER_PASSWORD_HASH = '3754c03824c4ea3b13e7b4b2d7ad35992dbf64f9ee680493fc7093bf176f49e5';

declare global {
    interface Window {
        dataLayer: unknown[];
        gnshbrequest: {
            cmd: unknown[];
            forceInternalRequest: () => void;
        };
        adpushup: {
            que: unknown[];
        };
    }
}

const { $translator: translator, $isGranted: isGranted, $locales: locales, $loadScript: loadScript } = useNuxtApp();
const config = useConfig();
const runtimeConfig = useRuntimeConfig();

const store = useMainStore();

const userCountry = useState('userCountry', () => useRequestHeaders(['x-country'])['x-country'] ?? null);

const route = useRoute();

useHead(() => {
    if (route.query.background === 'transparent') {
        return {
            bodyAttrs: {
                class: 'transparent',
            },
        };
    }
    return {};
});

const theme = route.query.theme as string | undefined;

const mode = useDark();

// Only set the theme if it is valid, otherwise, disregard the value
if (theme && ['light', 'dark', 'automatic'].includes(theme)) {
    mode.setMode(theme as Mode);
}

// Only set the theme if it is valid, otherwise, disregard the value
if (theme && ['light', 'dark', 'automatic'].includes(theme)) {
    mode.setMode(theme as Mode);
}

const testerPasswordCookie = useCookie('tester-password', longtimeCookieSetting);
const testerPassword = ref('');

const requiresLogin = computed((): boolean => {
    if (config.macrolanguage?.enabled) {
        return false;
    }

    if (runtimeConfig.public.env === 'test') {
        return true;
    }

    if (config.locale !== '_' && !(locales as Record<string, LocaleDescription>)[config.locale]?.published) {
        return true;
    }

    return false;
});
const testerPasswordValid = ref<boolean | undefined>();
const checkTesterPassword = async () => {
    if (testerPassword.value) {
        testerPasswordCookie.value = testerPassword.value;
    }
    if (testerPasswordCookie.value) {
        testerPasswordValid.value = await sha256(testerPasswordCookie.value) === TESTER_PASSWORD_HASH;
    }
};

if (requiresLogin.value) {
    await checkTesterPassword();
}

onMounted(executeUnlessPrerendering(async () => {
    sorter();

    confirmAge();

    store.setAdsVisibility(await decideShowAds());
    loadAds();
    watch(
        () => store.adsVisible,
        () => loadAds(),
    );
    watch(
        route,
        async () => {
            store.setAdsVisibility(await decideShowAds());
        },
        { deep: true, immediate: true },
    );
    watch(
        () => store.user?.activeSubscription,
        async () => {
            store.setAdsVisibility(await decideShowAds());
        },
    );

    let needsRefresh = false;
    const bc = new BroadcastChannel('account_switch');
    bc.onmessage = (ev): void => {
        if (ev.data !== store.user?.username) {
            needsRefresh = true;
            if (document.hasFocus()) {
                needsRefresh = false;
                window.location.reload();
            }
        }
    };
    window.onfocus = (): void => {
        if (needsRefresh) {
            needsRefresh = false;
            window.location.reload();
        }
    };

    // making census reports print-friendly
    window.addEventListener('beforeprint', () => {
        document.querySelectorAll('iframe[loading=lazy]').forEach((iframe) => {
            iframe.removeAttribute('loading');
            iframe.setAttribute('src', iframe.getAttribute('src')!);
        });
        document.querySelectorAll('iframe.graph').forEach((iframe) => {
            const graph = iframe as HTMLIFrameElement;
            graph.style.width = '718px'; // A4 width - 1cm margins at 96dpi
            graph.style.height = '400px';
        });
        document.querySelectorAll('details').forEach((d) => d.setAttribute('open', ''));
    });
}));

const dialogue = useDialogue();
const confirmAge = async (): Promise<void> => {
    if (!translator.has('footer.ageLimit') || localStorage.getItem('ageConfirmed')) {
        return;
    }

    await dialogue.alert(translator.translate('footer.ageLimit'));

    localStorage.setItem('ageConfirmed', '1');
};

const provider = useStorage<string | null>('ads-provider', null);

if (provider.value === null || !Object.values(ENABLED_ADS_PROVIDERS).includes(provider.value)) {
    provider.value = 'publift';
}

const adsEnabled = computed((): boolean => {
    if (isGranted(PermissionAreas.Null) && provider.value === 'none') {
        return false;
    }

    return !!config.ads?.enabled && import.meta.env?.APP_ENV === 'production';
});

const decideShowAds = async (): Promise<boolean> => {
    if (!adsEnabled.value) {
        return false;
    }

    // subscribers don't see ads
    if (store.user?.activeSubscription) {
        return false;
    }

    // visitors of subscribers' cards don't see ads
    if (route.name === 'profile-username') {
        // we can't seem to pass data from page to layout, so we made a quick API request instead
        const isSupporterCard = await $fetch(`/api/user/supporter/${route.params.username}`);
        console.log('loading isSupporterCard', isSupporterCard);
        if (isSupporterCard) {
            return false;
        }
    }

    return true;
};

const loadAds = async (): Promise<void> => {
    if (!store.adsVisible) {
        return;
    }

    store.setAdsInternal(
        prepareAdsInternal(
            config.locale,
            await $fetch('/api/admin/adsinternal'),
            userCountry.value,
        ),
    );

    try {
        const key = provider.value as keyof typeof loadAdsForProvider;
        if (!Object.hasOwn(loadAdsForProvider, key)) {
            throw new Error(`Invalid provider: ${key}`);
        }
        await loadAdsForProvider[key]();
    } catch (error) {
        if (error instanceof LoadScriptError) {
            return;
        }
        throw error;
    }
};

const loadAdsForProvider = {
    publift: async (): Promise<void> => {
        await loadScript(
            'publift',
            'https://cdn.fuseplatform.net/publift/tags/2/3329/fuse.js',
            undefined,
            'head',
        );
    },
    geniee: async (): Promise<void> => {
        window.gnshbrequest = window.gnshbrequest || { cmd: [] };
        window.gnshbrequest.cmd.push(function () {
            window.gnshbrequest.forceInternalRequest();
        });

        await loadScript(
            'gpt',
            'https://securepubads.g.doubleclick.net/tag/js/gpt.js',
            undefined,
            'head',
        );
        await loadScript(
            'geniee',
            'https://cpt.geniee.jp/hb/v1/222988/2860/wrapper.min.js',
            undefined,
            'head',
        );
        await loadAdsForProvider.pushup();
    },
    pushup: async (): Promise<void> => {
        await loadScript(
            'adpushup',
            'https://cdn.adpushup.com/47589/adpushup.js',
            undefined,
            'head',
        );
        window.adpushup = window.adpushup || { que: [] };
    },
};
</script>

<template>
    <div v-if="requiresLogin && !testerPasswordValid" class="body">
        <div class="container">
            <div class="alert alert-warning m-3 text-center">
                <Icon v="exclamation-triangle" />
                This is a test server
            </div>
            <div class="m-3">
                <div class="input-group py-1">
                    <input v-model="testerPassword" class="form-control" type="password" placeholder="Password" @keydown.enter.prevent="checkTesterPassword">
                    <button type="button" class="btn btn-primary btn-sm border" @click.prevent="checkTesterPassword">
                        <Icon v="sign-in" />
                        Sign in
                    </button>
                </div>
                <p v-if="testerPasswordCookie && testerPasswordValid === false" class="small text-danger">
                    <Icon v="exclamation-triangle" />
                    Password invalid
                </p>
            </div>
        </div>
    </div>
    <div v-else class="body">
        <div class="flex-grow-1 vh">
            <Header />
            <slot></slot>
            <TranslationMode />
            <ScrollButton />
        </div>
        <Footer />
        <Lightbox />
    </div>
</template>

<style lang="scss">
    @import "~/assets/variables";
    @import "avris-sorter/css";

    .vh {
        min-height: calc(100vh - #{$header-height});
    }
</style>
