<script setup lang="ts">
import { useNuxtApp } from '#app';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';

defineProps<{
    pronoun: PronounOrInterchangeablePronoun;
}>();

const { $translator: translator } = useNuxtApp();

const glue = ` ${translator.translate('pronouns.or')} `;
</script>

<template>
    <div class="alert alert-primary">
        <h2 class="text-center mb-0">
            <template v-if="pronoun.kind !== 'interchangeable'">
                <strong><Spelling escape :text="pronoun.name()" /></strong><small v-if="pronoun.smallForm">/<Spelling :text="pronoun.morphemes[pronoun.smallForm][0].spelling" /></small>
            </template>
            <template v-else>
                <template v-for="(memberPronoun, i) in pronoun.memberPronouns" :key="i">
                    <nuxt-link :to="`/${memberPronoun.canonicalName}`">
                        <strong>
                            <Spelling :text="memberPronoun.name()" escape />
                        </strong>
                    </nuxt-link>
                    <span v-if="i < pronoun.memberPronouns.length - 1"><Spelling :text="glue" /></span>
                </template>
            </template>
        </h2>
        <p v-if="pronoun.description" class="h6 small text-center mb-0 mt-2">
            <em>
                (<RenderMF2
                    :text="pronoun.kind === 'interchangeable'
                        ? `${$t('pronouns.alt.header')}: ${pronoun.description(glue)}`
                        : pronoun.description"
                />)
            </em>
        </p>
    </div>
</template>
