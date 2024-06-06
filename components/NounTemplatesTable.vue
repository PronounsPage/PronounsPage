<template>
    <table class="table table-striped table-hover table-fixed-3 mt-2">
        <thead>
            <tr>
                <th class="text-nowrap">
                    <Icon v="mars" />
                    <span class="d-none d-md-inline"><T>nouns.masculine</T></span>
                    <span class="d-md-none"><T>nouns.masculineShort</T></span>
                </th>
                <th class="text-nowrap">
                    <Icon v="venus" />
                    <span class="d-none d-md-inline"><T>nouns.feminine</T></span>
                    <span class="d-md-none"><T>nouns.feminineShort</T></span>
                </th>
                <th class="text-nowrap">
                    <Icon v="neuter" />
                    <span class="d-none d-md-inline"><T>nouns.neuter</T></span>
                    <span class="d-md-none"><T>nouns.neuterShort</T></span>
                </th>
                <th></th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="(template, i) in templates" :key="i">
                <td>
                    <Noun :noun="template" gender="masc" />
                </td>
                <td>
                    <Noun :noun="template" gender="fem" />
                </td>
                <td>
                    <Noun :noun="template" gender="neutr" />
                </td>
                <th>
                    <ul class="list-unstyled list-btn-concise">
                        <slot name="buttons" :template="template"></slot>
                    </ul>
                </th>
            </tr>
        </tbody>
    </table>
</template>

<script lang="ts">
import Vue from 'vue';
import type { MinimalNoun } from '../src/classes.ts';
import { nounTemplates } from '../src/data.ts';

export default Vue.extend({
    props: {
        templateBase: { default: '', type: String },
    },
    computed: {
        templates(): MinimalNoun[] {
            return nounTemplates.map((template) => {
                return template.fill(this.templateBase || '-');
            });
        },
    },
});
</script>
