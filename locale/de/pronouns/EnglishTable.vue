<script setup lang="ts">
import { capitalise } from '#shared/helpers.ts';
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
                    <th><em>They read</em></th>
                    <th><em>This is their cat</em></th>
                    <th><em>I speak with them</em></th>
                    <th><em>I like them</em></th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(description, pronoun) in table">
                    <th>
                        <nuxt-link :to="`/${pronouns[pronoun].canonicalName}`">
                            {{ pronouns[pronoun].name() }}
                            <br v-if="description">
                            <small>{{ description }}</small>
                        </nuxt-link>
                    </th>
                    <td>
                        <strong>{{ capitalise(pronouns[pronoun].morphemes.pronoun_n ?? '') }}</strong> liest
                    </td>
                    <td>
                        Das ist <strong>{{ pronouns[pronoun].morphemes.possessive_determiner_f_n }}</strong> Katze
                    </td>
                    <td>
                        Ich spreche mit <strong>{{ pronouns[pronoun].morphemes.pronoun_d }}</strong>
                    </td>
                    <td>
                        Ich mag <strong>{{ pronouns[pronoun].morphemes.pronoun_a }}</strong>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
