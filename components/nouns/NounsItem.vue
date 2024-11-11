<script setup lang="ts">
import type { genders, MinimalNoun } from '~/src/classes.ts';

defineProps<{
    noun: MinimalNoun;
    gender: typeof genders[number];
}>();

const config = useConfig();
</script>

<template>
    <div class="d-flex flex-md-column gap-2 h-md-100">
        <NounsGenderLabel class="bold d-md-none" :gender="gender" concise />
        <ul class="list-singular col mb-0">
            <li v-for="(w, i) in noun[gender]" :key="i">
                <Abbreviation v-slot="{ word }" :v="w">
                    <NounsDeclension
                        v-if="gender === 'neutr' && config.nouns.declension"
                        :word="word"
                        tooltip
                    />
                    <Spelling v-else :text="word" />
                </Abbreviation>
            </li>
        </ul>
        <ul v-if="config.nouns.plurals" class="list-plural col mb-0">
            <li v-for="(w, i) in noun[`${gender}Pl`]" :key="i">
                <Abbreviation v-slot="{ word }" :v="w">
                    <NounsDeclension
                        v-if="gender === 'neutr' && config.nouns.declension"
                        :word="word"
                        plural
                        :singular-options="noun.neutr"
                        tooltip
                    />
                    <Spelling v-else :text="word" />
                </Abbreviation>
            </li>
        </ul>
    </div>
</template>
