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
        <li v-for="(w, i) in noun.words[gender]?.[!plural ? 'singular' : 'plural']" :key="i">
            <Abbreviation v-slot="{ word }" :v="w">
                <NounsDeclension
                    v-if="gender === 'neutr' && config.nouns.declension"
                    :word
                    :plural
                    :declension="noun.declension"
                    tooltip
                />
                <Spelling v-else :text="word" />
            </Abbreviation>
        </li>
    </ul>
</template>
