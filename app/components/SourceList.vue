<script setup lang="ts">
import type { Source, Filter } from '#shared/classes.ts';
import { makeId } from '#shared/helpers.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';

const props = defineProps<{
    sources: Source[];
    pronoun?: PronounOrInterchangeablePronoun;
    filter?: Filter;
}>();

const { $translator: translator } = useNuxtApp();

const glue = ` ${translator.translate('pronouns.or')} `;

const sourcesUnique = computed(() => {
    const sourcesMap: Record<string, Source> = {};
    for (const source of props.sources) {
        sourcesMap[source.id] = source;
    }
    return Object.values(sourcesMap);
});

const visibleSources = computed(() => {
    return sourcesUnique.value.filter((source) => !props.filter || source.matches(props.filter));
});

const notEmpty = computed(() => {
    return visibleSources.value.length > 0;
});

const listId = makeId(6);
</script>

<template>
    <div v-if="notEmpty">
        <slot></slot>
        <div v-if="pronoun && pronoun.kind !== 'interchangeable' && pronoun.sourcesInfo" class="alert alert-info small">
            <Icon v="info-circle" />
            <RenderMF2 :text="pronoun.sourcesInfo" />
        </div>
        <SourcesChart :sources="sources" :label="pronoun ? pronoun.name(glue) : ''" />
        <ul class="list-unstyled">
            <li v-for="source in visibleSources" :key="`${source.id}-${listId}`" class="my-2 clearfix">
                <SourceItem :source="source" />
            </li>
        </ul>
    </div>
</template>
