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
                    <td v-if="pronouns[pronoun].plural[0]">
                        Eg eri tyst<strong>{{ pronouns[pronoun].morphemes.adjective_ur__ }}</strong>
                    </td>
                    <td v-else>
                        Eg eri tyst<strong>{{ pronouns[pronoun].morphemes.adjective_ur__ }}</strong>
                    </td>
                    <td v-if="pronouns[pronoun].plural[0]">
                        Vilt tú gera tað
                        sjálv<strong>{{ pronouns[pronoun].morphemes.adjective_ur__t }}</strong>?
                    </td>
                    <td v-else>
                        Vilt tú gera tað
                        sjálv<strong>{{ pronouns[pronoun].morphemes.adjective_ur__t }}</strong>?
                    </td>
                    <td v-if="pronouns[pronoun].plural[0]">
                        Onkur segði at [<strong>{{ pronouns[pronoun].morphemes.pronoun_nominative }}</strong>] eru
                        v<strong>{{ pronouns[pronoun].morphemes.adjective_a_oe_a }}</strong>k<strong>{{ pronouns[pronoun].morphemes.adjective_ur_ur_urt }}</strong>
                    </td>
                    <td v-else>
                        Onkur segði at [<strong>{{ pronouns[pronoun].morphemes.pronoun_nominative }}</strong>] er
                        v<strong>{{ pronouns[pronoun].morphemes.adjective_a_oe_a }}</strong>k<strong>{{ pronouns[pronoun].morphemes.adjective_ur_ur_urt }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
