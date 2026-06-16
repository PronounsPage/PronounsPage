<script setup lang="ts">
import { useLocalStorage } from '@vueuse/core';

function detectAdblockBait() {
    return new Promise((resolve) => {
        const bait = document.createElement('div');
        bait.className = 'ad ads adsbox ad-banner adsbygoogle';
        bait.style.cssText = 'position:absolute;left:-9999px;top:-9999px;height:1px;width:1px;';
        document.body.appendChild(bait);

        window.setTimeout(() => {
            const wasBlocked =
                bait.offsetParent === null ||
                bait.offsetHeight === 0 ||
                bait.clientHeight === 0 ||
                window.getComputedStyle(bait).display === 'none';
            bait.remove();
            resolve(wasBlocked);
        }, 100);
    });
}

function detectAdblockScript() {
    return new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
        s.onload = () => resolve(false);
        s.onerror = () => resolve(true);
        document.head.appendChild(s);
    });
}

const dismissed = useLocalStorage('supporter-adb-banner-dismissed', false, { initOnMounted: true });
const detected = ref<boolean | null>(null);

onMounted(async () => {
    if (dismissed.value) {
        return;
    }
    const adblockSignals = await Promise.all([
        detectAdblockBait(),
        detectAdblockScript(),
    ]);
    detected.value = adblockSignals.some(Boolean);
});
</script>

<template>
    <div v-if="detected && !dismissed" class="container">
        <div class="alert alert-primary position-relative">
            <button type="button" class="btn-close position-absolute top-0 end-0 m-2" style="height: 0.5em; width: 0.5em" @click="dismissed = true"></button>
            <p>
                It looks like you might be using an ad blocker. That's totally understandable, nobody likes ads!
                But they <em>are</em> what keeps this project running… If only one could
                <strong>get rid of ads while still supporting the creators…</strong>
            </p>
            <p>
                Well, good news, we've come up with a different solution!
                For a small monthly contribution you can not only get rid of ads,
                but also adorn your card with a pretty <SupporterBadge link /> badge and support our collective's mission
                of making the language more inclusive and wholesome.
            </p>
            <p class="mb-0">
                🩷 Rather than being dependent on advertisers, let's build a crowdfunded community project!
                <nuxt-link to="/supporter" type="button" class="btn btn-outline-primary btn-sm" @click="dismissed = true">
                    <Icon v="gem" /> Become a supporter
                </nuxt-link>
            </p>
        </div>
    </div>
</template>

<style scoped lang="scss">
@import "assets/variables";
.alert-primary {
    border-top: 4px solid $primary;
}
.btn-close {
    height: 0.5em; width: 0.5em
}
</style>
