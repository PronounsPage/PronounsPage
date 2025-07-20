<script setup lang="ts">
import { availableNumeri } from '~~/shared/nouns.ts';
import type { NounClass, NounConvention } from '~~/shared/nouns.ts';

defineProps<{
    nounClass: WithKey<NounClass>;
    nounConvention: WithKey<NounConvention>;
}>();

const config = useConfig();
</script>

<template>
    <div class="col-6 col-md-3 ">
        <NounsClassExample
            v-for="numerus of availableNumeri(config)"
            :key="numerus"
            :noun-class
            :noun-convention
            :numerus
        />
    </div>
</template>
