<script setup lang="ts">
import { useRouteQuery } from '@vueuse/router';

import { useNuxtApp } from '#app';
import { randomNumber } from '#shared/helpers.ts';
import type { Example } from '#shared/language/examples.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import ExerciseEvaluation from '~/components/exercise/ExerciseEvaluation.vue';
import { loadPronounExamples, loadPronouns } from '~/src/data.ts';
import { totalTasks } from '~/src/exercise.ts';
import type { ProcessedExamplePart, Task } from '~/src/exercise.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.exercise),
});

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const [pronouns, pronounExamples] = await Promise.all([loadPronouns(config), loadPronounExamples()]);

const pronounPath = useRouteQuery('pronoun');

const pronoun = computed(() => {
    return buildPronoun(pronouns, pronounPath.value as string, config, translator);
});

const tasks = ref<Task[]>([]);
const isFinished = ref(false);

const start = () => {
    if (pronoun.value === null) {
        return;
    }
    const exampleValues = pronoun.value.toExampleValues();
    const suitableExamples = pronounExamples
        .filter((example) => example.areRequiredExampleValuesPresent(exampleValues));
    const chosenExamples = [];
    for (let i = 0; i < totalTasks; i++) {
        const index = randomNumber(0, suitableExamples.length - 1);
        chosenExamples.push(...suitableExamples.splice(index, 1));
    }
    tasks.value = chosenExamples.map((example) => ({ parts: processExample(example, pronoun.value!) }));
};

const processExample = (example: Example, pronoun: PronounOrInterchangeablePronoun) => {
    const parts = example.parts({
        ...pronoun.toExampleValues(),
        morphemeValues: {},
    });
    let morphemeCount = 0;
    return parts.map((part): ProcessedExamplePart => {
        if (typeof part === 'string') {
            return part;
        }
        const processedPart = {
            ...part,
            inputKey: morphemeCount,
        };
        morphemeCount += 1;
        return processedPart;
    });
};

const restart = () => {
    tasks.value = [];
    isFinished.value = false;
};
</script>

<template>
    <Page>
        <h2>
            <Icon v="dumbbell" />
            <T>pronouns.exercise.header</T>
        </h2>

        <section>
            <ExerciseStart v-if="tasks.length === 0" @start="start()" />
            <ExerciseCard v-else-if="!isFinished" :pronoun="pronoun!" :tasks @finish="isFinished = true" />
            <ExerciseEvaluation :pronoun="pronoun!" :tasks @restart="restart()" />
        </section>
    </Page>
</template>
