<script setup lang="ts">
import { randomItem } from '#shared/helpers.ts';
import type { Example, ExampleCategory } from '#shared/language/examples.ts';
import type { Pronoun } from '#shared/pronouns/pronoun.ts';

const props = withDefaults(defineProps<{
    exampleCategory: ExampleCategory;
    pronounsChoice: Pronoun[];
    counter?: number;
    link?: boolean;
    showPronunciation?: boolean;
}>(), {
    counter: 0,
});

const { $translator: translator } = useNuxtApp();

const example = shallowRef(props.exampleCategory.examples[0]);

const pronoun = ref<Pronoun | undefined>();

const exampleValues = computed(() => pronoun.value?.toExampleValues(props.counter));

const suitableExamples = computed((): Example[] => {
    return props.exampleCategory.examples.filter((example) => {
        return props.pronounsChoice.some((pronoun) => {
            return example.areRequiredExampleValuesPresent(pronoun.toExampleValues(props.counter));
        });
    });
});

const hasDifferentExample = computed((): boolean => {
    return props.pronounsChoice.length > 1 || suitableExamples.value.length > 1;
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
        const differentExamples = suitableExamples.value.filter((otherExample) => {
            return otherExample !== toRaw(example.value);
        });
        example.value = randomItem(differentExamples);
    }
    selectPronounForExample(!changeExample);
};

const selectPronounForExample = (forceDifferent: boolean): void => {
    const suitablePronouns = props.pronounsChoice.filter((otherPronoun) => {
        return example.value.areRequiredExampleValuesPresent(otherPronoun.toExampleValues()) &&
            (!forceDifferent || otherPronoun !== toRaw(pronoun.value));
    });
    pronoun.value = randomItem(suitablePronouns);
};

watchEffect(() => {
    selectPronounForExample(false);
});
</script>

<template>
    <li v-if="pronoun !== undefined && exampleValues !== undefined" class="my-1">
        <ExampleItem :example :example-values :show-pronunciation>
            <small v-if="link">
                (<nuxt-link :to="`/${pronoun.canonicalName}`"><Spelling escape :text="pronoun.canonicalName" /></nuxt-link>)
            </small>
        </ExampleItem>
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
