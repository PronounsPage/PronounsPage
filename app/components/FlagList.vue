<script setup lang="ts">
import { buildFlags, translateFlag } from '#shared/flags.ts';
import type { Flag } from '#shared/flags.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { loadPronouns } from '~/src/data.ts';

const props = defineProps<{
    mainPronoun?: PronounOrInterchangeablePronoun | null;
}>();

const modelValue = defineModel<string[]>({ required: true });

const config = useConfig();
const { $translator: translator } = useNuxtApp();

const pronouns = await loadPronouns(config);

const morphemeValues = computed(() => {
    if (props.mainPronoun) {
        return props.mainPronoun.toMorphemeValues();
    }
    if (config.profile.editorEnabled && config.profile.flags?.defaultPronoun) {
        return buildPronoun(pronouns, config.profile.flags?.defaultPronoun, config, translator)?.toMorphemeValues();
    }
    return undefined;
});

const allFlags = computed((): Record<string, Flag> => {
    return buildFlags(config.locale);
});

const allFlagsOptions = computed((): Record<string, string> => {
    const entries = Object.entries(allFlags.value).map(([flagName, flag]) => {
        return [flagName, `${translateFlag(translator, flag, morphemeValues.value)}|${flag.display}`];
    });
    entries.sort((a, b) => a[1].localeCompare(b[1]));
    return Object.fromEntries(entries);
});
</script>

<template>
    <ButtonList v-slot="s" v-model="modelValue" :options="allFlagsOptions">
        <Flag
            :name="s.desc.split('|')[0]"
            :alt="s.desc.split('|')[1]"
            :img="`/flags/${s.v}.png`"
            :asterisk="allFlags[s.v].asterisk"
        />
    </ButtonList>
</template>
