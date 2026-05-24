<script setup lang="ts">
import { loadPronouns } from '~/src/data.ts';

defineProps<{
    table: Record<string, string>;
}>();

const config = useConfig();
const pronouns = await loadPronouns(config);
</script>

<template>
    <div class="table-responsive">
        <table class="table text-nowrap">
            <thead>
                <tr>
                    <th></th>
                    <th><em>I received</em></th>
                    <th><em>You played</em></th>
                    <th><em>Somebody told them they are pretty</em></th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(description, pronoun) in table" :key="pronoun">
                    <th>
                        <nuxt-link :to="`/${pronouns[pronoun].canonicalName}`">
                            {{ pronouns[pronoun].name() }}
                            <br v-if="description">
                            <small>{{ description }}</small>
                        </nuxt-link>
                    </th>
                    <td v-if="pronouns[pronoun].plural">
                        Dosta<strong>{{ pronouns[pronoun].morphemes.verb_end_inter[0].spelling }}śmy</strong>
                    </td>
                    <td v-else>
                        Dostał<strong>{{ pronouns[pronoun].morphemes.verb_middle_inter[0].spelling }}m</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural">
                        Gra<strong>{{ pronouns[pronoun].morphemes.verb_end_inter[0].spelling }}ście</strong>
                    </td>
                    <td v-else>
                        Grał<strong>{{ pronouns[pronoun].morphemes.verb_middle_inter[0].spelling }}ś</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural">
                        Powiedzieli <strong>{{ pronouns[pronoun].morphemes.pronoun_d[0].spelling }}</strong>,
                        że [<strong>{{ pronouns[pronoun].morphemes.pronoun_n[0].spelling }}</strong>]
                        są ładn<strong>{{ pronouns[pronoun].morphemes.adjective_n[0].spelling }}</strong>
                    </td>
                    <td v-else>
                        Powiedzieli <strong>{{ pronouns[pronoun].morphemes.pronoun_d[0].spelling }}</strong>,
                        że [<strong>{{ pronouns[pronoun].morphemes.pronoun_n[0].spelling }}</strong>]
                        jest ładn<strong>{{ pronouns[pronoun].morphemes.adjective_n[0].spelling }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
