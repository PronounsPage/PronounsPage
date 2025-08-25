<script setup lang="ts">
import type { Noun } from '#shared/classes.ts';
import { availableNumeri, genders } from '#shared/nouns.ts';

const props = defineProps<{
    noun: Noun;
    base?: Noun;
}>();

const config = useConfig();

const visibleGenders = computed(() => {
    return genders.filter((gender) => {
        return (props.noun.words[gender]?.singular?.length ?? 0) > 0 ||
            (props.noun.words[gender]?.plural?.length ?? 0) > 0;
    });
});

const visibleNumeri = computed(() => availableNumeri(config));
</script>

<template>
    <template v-for="gender in visibleGenders" :key="gender">
        <div class="d-md-none bold" :style="{ gridArea: `${gender}Label` }" v-bind="$attrs">
            <NounsGenderLabel :gender="gender" concise />
        </div>
        <div
            v-for="numerus in visibleNumeri"
            :key="numerus"
            :style="{ gridArea: `${gender}${numerus === 'plural' ? 'Pl' : ''}` }"
            role="cell"
            v-bind="$attrs"
        >
            <div>
                <NounsItem :noun :gender :numerus />

                <div v-if="base" class="small my-5">
                    <p><strong><T>nouns.edited</T><T>quotation.colon</T></strong></p>
                    <Diff switchable>
                        <template #before>
                            <NounsItem :noun="base" :gender :numerus />
                        </template>
                        <template #after>
                            <NounsItem :noun="noun" :gender :numerus />
                        </template>
                    </Diff>
                </div>
            </div>
        </div>
    </template>
    <div v-if="noun.sourcesData?.length" style="grid-area: sources" v-bind="$attrs">
        <p><strong><T>sources.referenced</T><T>quotation.colon</T></strong></p>
        <ul class="list-unstyled mb-0">
            <li v-for="source in noun.sourcesData" :key="source.id">
                <SourceItem :source="source" />
            </li>
        </ul>
    </div>
    <div style="grid-area: buttons" v-bind="$attrs">
        <slot name="buttons"></slot>
    </div>
</template>
