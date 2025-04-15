<script setup lang="ts">
import { loadNounConventions } from '~/src/data.ts';
import type { NounConventionGroup } from '~/src/nouns.ts';

defineProps<{
    nounConventionGroup: NounConventionGroup;
}>();

const nounConventions = await loadNounConventions();
if (nounConventions === undefined) {
    throw new Error('no nounConventions defined');
}
</script>

<template>
    <p class="h5">
        <Spelling :text="nounConventionGroup.name" />
    </p>
    <p v-if="nounConventionGroup.description" class="small my-1">
        <Icon v="info-circle" />
        <LinkedText :text="nounConventionGroup.description" />
    </p>
    <ul>
        <NounsConventionsIndexItem
            v-for="nounConventionKey of nounConventionGroup.conventions"
            :key="nounConventionKey"
            :noun-convention="nounConventions.conventions[nounConventionKey]"
            :noun-convention-key
        />
    </ul>
</template>
