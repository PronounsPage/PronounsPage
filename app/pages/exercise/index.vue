<script setup lang="ts">
import { useLocalStorage } from '@vueuse/core';
import { useRouteQuery } from '@vueuse/router';

import { randomNumber } from '#shared/helpers.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import ExerciseEvaluation from '~/components/exercise/ExerciseEvaluation.vue';
import { loadPronounExamples } from '~/src/data.ts';
import { Task, totalTasks } from '~/src/exercise.ts';
import type { SoundSetting } from '~/src/exercise.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.exercise),
});

const config = useConfig();

const pronounExamples = await loadPronounExamples();

const pronounPath = useRouteQuery('pronoun');

const pronoun = shallowRef<PronounOrInterchangeablePronoun | undefined>();
const soundSetting = useLocalStorage<SoundSetting>('exercise.soundSetting', 'muted', { initOnMounted: true });

const tasks = ref<Task[]>([]);
const isFinished = ref(false);

const start = (selectedPronoun: PronounOrInterchangeablePronoun) => {
    pronoun.value = selectedPronoun;
    const exampleValues = pronoun.value.toExampleValues();
    const excludedMorphemes = config.exercise?.pronouns?.excludedMorphemes ?? [];
    const suitableExamples = pronounExamples
        .filter((example) => excludedMorphemes.every((morpheme) => !example.hasMorpheme(exampleValues, morpheme)))
        .filter((example) => example.areRequiredExampleValuesPresent(exampleValues));
    const chosenExamples = [];
    for (let i = 0; i < totalTasks; i++) {
        const index = randomNumber(0, suitableExamples.length - 1);
        chosenExamples.push(...suitableExamples.splice(index, 1));
    }
    const exampleValuesWithClearedMorphemes = { ...exampleValues, morphemeValues: {} };
    tasks.value = chosenExamples.map((example) => new Task(example.parts(exampleValuesWithClearedMorphemes)));
};

const restart = () => {
    tasks.value = [];
    isFinished.value = false;
};
</script>

<template>
    <Page>
        <LinksNav />

        <h2>
            <Icon v="dumbbell" />
            <T>exercise.header</T>
        </h2>

        <section>
            <ExerciseStart
                v-if="tasks.length === 0"
                v-model:pronoun-path="pronounPath"
                v-model:sound-setting="soundSetting"
                @start="(pronoun) => start(pronoun)"
            />
            <ExerciseCard
                v-else-if="!isFinished"
                v-model:sound-setting="soundSetting"
                :pronoun="pronoun!"
                :tasks
                @finish="isFinished = true"
            />
            <ExerciseEvaluation v-else :pronoun="pronoun!" :tasks @restart="restart()" />
        </section>
    </Page>
</template>
