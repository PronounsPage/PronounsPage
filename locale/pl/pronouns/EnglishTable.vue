<script setup lang="ts">
import { loadPronouns } from '~~/app/src/data.ts';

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
                    <td v-if="pronouns[pronoun].plural[0]">
                        Dosta<strong>{{ pronouns[pronoun].morphemes.verb_end_inter }}śmy</strong>
                    </td>
                    <td v-else>
                        Dostał<strong>{{ pronouns[pronoun].morphemes.verb_middle_inter }}m</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural[0]">
                        Gra<strong>{{ pronouns[pronoun].morphemes.verb_end_inter }}ście</strong>
                    </td>
                    <td v-else>
                        Grał<strong>{{ pronouns[pronoun].morphemes.verb_middle_inter }}ś</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural[0]">
                        Powiedzieli <strong>{{ pronouns[pronoun].morphemes.pronoun_d }}</strong>,
                        że [<strong>{{ pronouns[pronoun].morphemes.pronoun_n }}</strong>]
                        są ładn<strong>{{ pronouns[pronoun].morphemes.adjective_n }}</strong>
                    </td>
                    <td v-else>
                        Powiedzieli <strong>{{ pronouns[pronoun].morphemes.pronoun_d }}</strong>,
                        że [<strong>{{ pronouns[pronoun].morphemes.pronoun_n }}</strong>]
                        jest ładn<strong>{{ pronouns[pronoun].morphemes.adjective_n }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
