<script setup lang="ts">
import type { Noun } from '~/src/classes.ts';
import type { Gender, Numerus } from '~/src/nouns.ts';

withDefaults(defineProps<{
    noun: Noun;
    gender: Gender;
    numerus?: Numerus;
}>(), {
    numerus: 'singular',
});

const config = useConfig();
</script>

<template>
    <ul :class="[`list-${numerus}`, 'mb-0 ps-0']">
        <li v-for="(wordRaw, i) in noun.words[gender]?.[numerus]" :key="i">
            <NounsAbbreviation v-slot="{ word }" :word-raw>
                <NounsDeclension
                    v-if="config.nouns.declension?.enabled"
                    :word
                    :numerus
                    tooltip
                />
                <Spelling v-else :text="word.spelling" />
            </NounsAbbreviation>
        </li>
    </ul>
</template>
