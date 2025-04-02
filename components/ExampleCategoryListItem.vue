<script setup lang="ts">
import type { ExampleCategory, Example, Pronoun } from '~/src/classes.ts';
import { randomItem } from '~/src/helpers.ts';
import { requiredMorphemesPresent } from '~/src/language/examples.ts';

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

const example = ref(props.exampleCategory.examples[0]);

const exampleParts = computed(() => {
    if (pronoun.value === undefined) {
        return example.value.singularParts;
    }
    return example.value.parts(pronoun.value, props.counter);
});

const pronoun = ref<Pronoun | undefined>();

const morphemeValues = computed(() => pronoun.value?.toMorphemeValues(props.counter));

const suitableExamples = computed((): Example[] => {
    return props.exampleCategory.examples.filter((example) => {
        return props.pronounsChoice.some((pronoun) => {
            const exampleParts = example.parts(pronoun, props.counter);
            return requiredMorphemesPresent(exampleParts, pronoun.toMorphemeValues(props.counter));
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
        return requiredMorphemesPresent(exampleParts.value, otherPronoun.toMorphemeValues()) &&
            (!forceDifferent || otherPronoun !== toRaw(pronoun.value));
    });
    pronoun.value = randomItem(suitablePronouns);
};

selectPronounForExample(false);
</script>

<template>
    <li v-if="pronoun !== undefined && morphemeValues !== undefined" class="my-1">
        <Example :example-parts :morpheme-values :show-pronunciation>
            <small v-if="link">
                (<nuxt-link :to="`/${pronoun.canonicalName}`"><Spelling escape :text="pronoun.canonicalName" /></nuxt-link>)
            </small>
        </Example>
        <Tooltip :text="tooltipText">
            <button
                v-if="hasDifferentExample"
                type="button"
                class="btn btn-sm btn-link px-1 py-0"
                @click="selectDifferentExample()"
            >
                <Icon v="random" />
            </button>
        </Tooltip>
    </li>
</template>
