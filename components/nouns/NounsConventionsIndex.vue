<script setup lang="ts">
import NounsConventionsIndexItem from '~/components/nouns/NounsConventionsIndexItem.vue';
import { loadNounConventions } from '~/src/data.ts';

const nounConventions = await loadNounConventions();
</script>

<template>
    <ul v-if="nounConventions" class="list-group mt-4">
        <NounsConventionsIndexItem
            v-for="(nounConvention, key) in nounConventions.conventions"
            :key
            :noun-convention
            :noun-convention-key="key"
        />
    </ul>
</template>
