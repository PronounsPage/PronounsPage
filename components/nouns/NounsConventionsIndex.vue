<script setup lang="ts">
import { loadNounConventions } from '~/src/data.ts';

const nounConventions = await loadNounConventions();
</script>

<template>
    <ul v-if="nounConventions" class="list-group mt-4">
        <li
            v-for="nounConventionGroup of withKey(nounConventions.groups)"
            :key="nounConventionGroup.key"
            class="list-group-item"
        >
            <NounsConventionsIndexGroup :noun-convention-group />
        </li>
    </ul>
</template>
