<script setup lang="ts">
import sorter from 'avris-sorter';
import md5 from 'js-md5';
import { useCookie } from 'nuxt/app';

import useConfig from '~/composables/useConfig.ts';
import useDark from '~/composables/useDark.ts';
import useDialogue from '~/composables/useDialogue.ts';
import { longtimeCookieSetting } from '~/src/cookieSettings.ts';
import { LoadScriptError } from '~/src/errors.ts';
import { executeUnlessPrerendering } from '~/src/helpers.ts';
import { useMainStore } from '~/store/index.ts';

// no need to be super secure, just a sign that the page is not public
const TESTER_PASSWORD_HASH = '82feeb96d60170e714df8fb062301e90';

declare global {
    interface Window {
        dataLayer: unknown[];
        gnshbrequest: {
            cmd: any[];
            forceInternalRequest: () => void;
        };
        adpushup: {
            que: any[];
        };
    }
}

const { $translator: translator, $isGranted: isGranted, $locales: locales, $loadScript: loadScript } = useNuxtApp();
const config = useConfig();
const runtimeConfig = useRuntimeConfig();

const store = useMainStore();

useDark();

const testerPasswordCookie = useCookie('tester-password', longtimeCookieSetting);
const testerPassword = ref('');

const requiresLogin = computed((): boolean => {
    return !config.macrolanguage?.enabled && (runtimeConfig.public.env === 'test' ||
        config.locale !== '_' && !locales[config.locale]?.published);
});
const testerPasswordValid = computed((): boolean => {
    return !!testerPasswordCookie.value && md5(testerPasswordCookie.value) === TESTER_PASSWORD_HASH;
});
const checkTesterPassword = (): void => {
    testerPasswordCookie.value = testerPassword.value;
};

onMounted(executeUnlessPrerendering(() => {
    sorter();

    confirmAge();

    loadAds();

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
}));

const dialogue = useDialogue();
const confirmAge = async (): Promise<void> => {
    if (!translator.has('footer.ageLimit') || localStorage.getItem('ageConfirmed')) {
        return;
    }

    await dialogue.alert(translator.translate('footer.ageLimit'));

    localStorage.setItem('ageConfirmed', '1');
};

const adsEnabled = computed((): boolean => {
    if (isGranted()) {
        const adsVisible = parseInt(localStorage.getItem('adsVisible') || '0') === 1;
        if (!adsVisible) {
            return false;
        }
    }

    return !!config.ads?.enabled && import.meta.env?.APP_ENV === 'production';
});
const loadAds = async (): Promise<void> => {
    if (!adsEnabled.value) {
        return;
    }

    try {
        window.gnshbrequest = window.gnshbrequest || { cmd: [] };
        window.gnshbrequest.cmd.push(function () {
            window.gnshbrequest.forceInternalRequest();
        });

        const splitProbability = Math.floor(Math.random() * 100);
        if (splitProbability < 50) {
            const s1 = document.createElement("script");
            s1.async = true;
            const element =
                document.getElementsByTagName("head")[0] ||
                document.getElementsByTagName("body")[0];
            s1.src = "https://cdn.fuseplatform.net/publift/tags/2/3329/fuse.js";
            element.appendChild(s1);
        } else {
            (function (w, d) {
                const s = d.createElement("script");
                s.src = "//cdn.adpushup.com/47589/adpushup.js";
                s.crossOrigin = "anonymous";
                s.type = "text/javascript";
                s.async = true;
                (
                    d.getElementsByTagName("head")[0] ||
                    d.getElementsByTagName("body")[0]
                ).appendChild(s);
                w.adpushup = w.adpushup || { que: [] };
            })(window, document);
        }

        // await loadScript(
        //     'gpt',
        //     'https://securepubads.g.doubleclick.net/tag/js/gpt.js',
        //     undefined,
        //     'head',
        // );
        // await loadScript(
        //     'geniee',
        //     'https://cpt.geniee.jp/hb/v1/222988/2860/wrapper.min.js',
        //     undefined,
        //     'head',
        // );
    } catch (error) {
        if (error instanceof LoadScriptError) {
            return;
        }
        throw error;
    }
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
                <p v-if="testerPasswordCookie && !testerPasswordValid" class="small text-danger">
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
    @import "assets/variables";
    @import "~avris-sorter/dist/Sorter.min.css";

    .vh {
        min-height: calc(100vh - #{$header-height});
    }
</style>
