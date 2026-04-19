<script setup lang="ts">
import { loadNounsData } from '~/src/data.ts';

const nounsData = await loadNounsData();
</script>

<template>
    <ul v-if="nounsData.conventionGroups" class="list-group mt-4">
        <li
            v-for="nounConventionGroup of entriesWithKeys(nounsData.conventionGroups)"
            :key="nounConventionGroup.key"
            class="list-group-item"
        >
            <NounsConventionsIndexGroup :noun-convention-group />
        </li>
    </ul>
</template>
