<script setup lang="ts">
import type { Noun } from '~/src/classes.ts';
import type { Gender } from '~/src/nouns.ts';

defineProps<{
    noun: Noun;
    gender: Gender;
    plural?: boolean;
}>();

const config = useConfig();
</script>

<template>
    <ul :class="[plural ? 'list-plural' : 'list-singular', 'mb-0 ps-0']">
        <li v-for="(wordRaw, i) in noun.words[gender]?.[!plural ? 'singular' : 'plural']" :key="i">
            <NounsAbbreviation v-slot="{ word }" :word-raw>
                <NounsDeclension
                    v-if="config.nouns.declension?.enabled"
                    :word
                    :plural
                    tooltip
                />
                <Spelling v-else :text="word.spelling" />
            </NounsAbbreviation>
        </li>
    </ul>
</template>
