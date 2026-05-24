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
                    <th><em>I am thirsty</em></th>
                    <th><em>Do you want to do it yourself?</em></th>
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
                        Eg eri tyst<strong>{{ pronouns[pronoun].morphemes.adjective_ur__[0].spelling }}</strong>
                    </td>
                    <td v-else>
                        Eg eri tyst<strong>{{ pronouns[pronoun].morphemes.adjective_ur__[0].spelling }}</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural">
                        Vilt tú gera tað
                        sjálv<strong>{{ pronouns[pronoun].morphemes.adjective_ur__t[0].spelling }}</strong>?
                    </td>
                    <td v-else>
                        Vilt tú gera tað
                        sjálv<strong>{{ pronouns[pronoun].morphemes.adjective_ur__t[0].spelling }}</strong>?
                    </td>
                    <td v-if="pronouns[pronoun].plural">
                        Onkur segði at [<strong>{{ pronouns[pronoun].morphemes.pronoun_nominative[0].spelling }}</strong>] eru
                        v<strong>{{ pronouns[pronoun].morphemes.adjective_a_oe_a[0].spelling }}</strong>k<strong>{{ pronouns[pronoun].morphemes.adjective_ur_ur_urt[0].spelling }}</strong>
                    </td>
                    <td v-else>
                        Onkur segði at [<strong>{{ pronouns[pronoun].morphemes.pronoun_nominative[0].spelling }}</strong>] er
                        v<strong>{{ pronouns[pronoun].morphemes.adjective_a_oe_a[0].spelling }}</strong>k<strong>{{ pronouns[pronoun].morphemes.adjective_ur_ur_urt[0].spelling }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
