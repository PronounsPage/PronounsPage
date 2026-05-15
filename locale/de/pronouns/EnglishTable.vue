<script setup lang="ts">
import { capitalise } from '#shared/helpers.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import type { Pronoun } from '#shared/pronouns/pronoun.ts';
import { loadPronouns } from '~/src/data.ts';

interface TableRow {
    pronoun: string;
    description?: string;
}

const props = defineProps<{
    table: TableRow[];
}>();

const { $translator: translator } = useNuxtApp();
const config = useConfig();
const pronouns = await loadPronouns(config);

const rows = computed(() => {
    return props.table.map((row) => ({
        ...row,
        pronoun: buildPronoun(pronouns, row.pronoun, config, translator) as Pronoun,
    }));
});
</script>

<template>
    <div class="table-responsive">
        <table class="table text-nowrap">
            <thead>
                <tr>
                    <th></th>
                    <th><em>They read</em></th>
                    <th><em>This is their cat</em></th>
                    <th><em>I speak with them</em></th>
                    <th><em>I like them</em></th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="{ pronoun, description } of rows" :key="pronoun?.canonicalName">
                    <th>
                        <nuxt-link :to="`/${pronoun.canonicalName}`">
                            {{ pronoun.name() }}
                            <small v-if="description" class="d-block">{{ description }}</small>
                        </nuxt-link>
                    </th>
                    <td>
                        <strong>{{ capitalise(pronoun.morphemes.pronoun_n[0].spelling) }}</strong>
                        <template v-if="pronoun.plural">
                            lesen
                        </template>
                        <template v-else>
                            liest
                        </template>
                    </td>
                    <td>
                        Das ist <strong>{{ pronoun.morphemes.possessive_determiner_f_n[0].spelling }}</strong> Katze
                    </td>
                    <td>
                        Ich spreche mit <strong>{{ pronoun.morphemes.pronoun_d[0].spelling }}</strong>
                    </td>
                    <td>
                        Ich mag <strong>{{ pronoun.morphemes.pronoun_a[0].spelling }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
