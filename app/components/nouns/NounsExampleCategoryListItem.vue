<script setup lang="ts">
import { randomItem } from '#shared/helpers.ts';
import type { Example, ExampleValues, ExampleCategory } from '#shared/language/examples.ts';

const props = defineProps<{
    exampleCategory: ExampleCategory;
    exampleValues: ExampleValues;
}>();

const { $translator: translator } = useNuxtApp();

const example = shallowRef<Example | undefined>(props.exampleCategory.examples[0]);

const suitableExamples = computed((): Example[] => {
    return props.exampleCategory.examples.filter((example) => {
        return example.areRequiredExampleValuesPresent(props.exampleValues);
    });
});

const hasDifferentExample = computed((): boolean => {
    return suitableExamples.value.length > 1;
});

const tooltipText = computed((): string => {
    if (props.exampleCategory.name) {
        return translator.translate('pronouns.examples.shuffleNamed', { category: props.exampleCategory.name });
    }
    return translator.translate('pronouns.examples.shuffle');
});

const selectDifferentExample = (): void => {
    const changeExample = suitableExamples.value.length > 1;
    if (changeExample) {
        const differentPronounExamples = suitableExamples.value.filter((otherExample) => {
            return otherExample !== toRaw(example.value);
        });
        example.value = randomItem(differentPronounExamples);
    }
};
</script>

<template>
    <li v-if="example !== undefined" class="my-1">
        <ExampleItem :example :example-values />
        <Tooltip
            v-if="hasDifferentExample"
            :text="tooltipText"
            tag="button"
            type="button"
            class="btn btn-sm btn-link px-1 py-0"
            @click="selectDifferentExample()"
        >
            <Icon v="random" />
        </Tooltip>
    </li>
</template>
