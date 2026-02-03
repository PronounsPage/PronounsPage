<script lang="ts" setup>
import { useLocalStorage } from '@vueuse/core';

import { ENABLED_ADS_PROVIDERS } from '#shared/ads.ts';

const providerStorage = useLocalStorage<string | undefined | null>('ads-provider', undefined, { initOnMounted: true });

const setProvider = (provider: string | null) => {
    providerStorage.value = provider;
    setTimeout(() => {
        window.location.reload();
    }, 100);
};
</script>

<template>
    <ul v-if="providerStorage !== undefined" class="list-inline">
        <li v-for="(provider, label) in ENABLED_ADS_PROVIDERS" :key="label" class="list-inline-item">
            <button
                type="button"
                :class="['btn btn-sm', providerStorage === provider ? 'btn-info' : 'btn-outline-info']"
                @click="setProvider(provider)"
            >
                {{ label }}
            </button>
        </li>
    </ul>
</template>
