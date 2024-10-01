<script setup lang="ts">
import { buildPronoun } from '~/src/buildPronoun.ts';
import type { Pronoun } from '~/src/classes.ts';
import { pronouns as pronounsData } from '~/src/data.ts';

const props = defineProps<{
    pronouns: Pronoun[] | string[];
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const visiblePronouns = computed(() => {
    return props.pronouns
        .map((pronoun): { pronoun: Pronoun, display?: string } | undefined => {
            if (typeof pronoun === 'string') {
                const parsed = buildPronoun(pronounsData, pronoun, config, translator);
                if (parsed) {
                    parsed.description = '';
                    if (pronoun.includes('&')) {
                        return { pronoun: parsed };
                    } else {
                        return { pronoun: parsed, display: pronoun };
                    }
                }
            } else if (!pronoun.hidden) {
                return { pronoun };
            }
        })
        .filter((entry) => entry !== undefined);
});

const glue = ` ${translator.translate('pronouns.or')} `;

const addSlash = (link: string): string => {
    return link + (['*', '\''].includes(link.substring(link.length - 1)) ? '/' : '');
};
</script>

<template>
    <ul>
        <li v-for="{ pronoun, display } in visiblePronouns" :key="pronoun.canonicalName">
            <nuxt-link :to="addSlash(`${config.pronouns.prefix || ''}/${pronoun.canonicalName}`)">
                <strong v-if="display">{{ display }}</strong>
                <strong v-else><Spelling :text="pronoun.name(glue)" /></strong><small v-if="pronoun.smallForm">/<Spelling :text="pronoun.morphemes[pronoun.smallForm] ?? undefined" /></small>
                <template v-if="pronoun.description">
                    –
                    <small><Spelling :text="pronoun.description as string" /></small>
                </template>
            </nuxt-link>
            <NormativeBadge v-if="pronoun.normative" />
        </li>
    </ul>
</template>
