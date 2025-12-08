<script setup lang="ts">
import { buildPronounUsage } from '#shared/buildPronoun.ts';
import type { Pronoun } from '#shared/classes.ts';
import { loadPronounLibrary } from '~/src/data.ts';

const props = defineProps<{
    pronouns: Pronoun[] | string[];
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const pronounLibrary = await loadPronounLibrary(config);

const glue = ` ${translator.translate('pronouns.or')} `;

const showHidden = ref(false);

const visiblePronouns = computed(() => {
    return props.pronouns
        .map((pronoun) => {
            if (typeof pronoun === 'string') {
                const usage = buildPronounUsage(pronounLibrary, pronoun, config, translator);
                if (usage) {
                    return {
                        path: pronoun,
                        short: usage.short.options.join(usage.short.glue),
                    };
                }
            } else if (!pronoun.hidden || showHidden.value) {
                return {
                    path: pronoun.canonicalName,
                    short: pronoun.name(glue),
                    description: pronoun.description,
                    normative: pronoun.normative,
                    smallForm: pronoun.smallForm ? pronoun.morphemes[pronoun.smallForm] : undefined,
                };
            }
        })
        .filter((entry) => entry !== undefined);
});

const hiddenCount = computed(() => {
    return props.pronouns.filter((pronoun) => typeof pronoun !== 'string' && pronoun.hidden).length;
});
</script>

<template>
    <ul>
        <li v-for="pronoun in visiblePronouns" :key="pronoun.path">
            <PronounsIndexLink :path="pronoun.path">
                <strong><Spelling :text="pronoun.short" /></strong><small v-if="pronoun.smallForm">/<Spelling :text="pronoun.smallForm" /></small>
                <template v-if="pronoun.description">
                    –
                    <small><Spelling :text="pronoun.description as string" /></small>
                </template>
            </PronounsIndexLink>
            <NormativeBadge v-if="pronoun.normative" />
        </li>
    </ul>
    <button
        v-if="hiddenCount > 0 && !showHidden"
        type="button"
        class="btn btn-link d-block btn-sm text-start mt-1 ps-0 py-0 text-wrap"
        @click="showHidden = true"
    >
        <Icon v="plus-circle" />
        <T>pronouns.hidden.expand</T>
    </button>
</template>
