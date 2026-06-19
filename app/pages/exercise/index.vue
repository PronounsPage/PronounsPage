<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';
import { useRouteQuery } from '@vueuse/router';

import { useNuxtApp } from '#app';
import { randomNumber } from '#shared/helpers.ts';
import type { ExamplePartMorpheme, ExamplePartNoun, Example } from '#shared/language/examples.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';
import { buildPronoun } from '#shared/pronouns/buildPronoun.ts';
import { loadPronounExamples, loadPronouns } from '~/src/data.ts';

definePageMeta({
    translatedPaths: (config) => translatedPathByConfigModule(config.exercise),
});

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const [pronouns, pronounExamples] = await Promise.all([loadPronouns(config), loadPronounExamples()]);

const glue = ` ${translator.translate('pronouns.or')} `;

const pronounPath = useRouteQuery('pronoun');

const pronoun = computed(() => {
    return buildPronoun(pronouns, pronounPath.value as string, config, translator);
});

const tasks = shallowRef<Example[]>([]);
const totalTasks = 10;

const tasksAnswered = ref(0);
const tasksAnsweredCorrectly = ref(0);

const answers = ref<string[]>([]);

interface Result {
    isCorrect: boolean;
    solution?: MorphemeValue;
}

const result = ref<Result[] | undefined>();

export type ProcessedExamplePart = string | ExamplePartMorpheme & { inputKey: number } | ExamplePartNoun & { inputKey: number };

const currentTask = ref<ProcessedExamplePart[] | undefined>();

const form = useTemplateRef('form');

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
    tasks.value = chosenExamples;
    tasksAnswered.value = 0;
    tasksAnsweredCorrectly.value = 0;
    nextTask();
};

const nextTask = async () => {
    if (tasks.value.length <= tasksAnswered.value || pronoun.value === null) {
        return;
    }
    const example = tasks.value[tasksAnswered.value];
    const parts = example.parts({
        ...pronoun.value.toExampleValues(),
        morphemeValues: {},
    });
    let morphemeCount = 0;
    const processedParts = parts.map((part): ProcessedExamplePart => {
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
    answers.value = [...new Array(morphemeCount).keys()].map(() => '');
    result.value = undefined;
    currentTask.value = processedParts;
    await nextTick();
    form.value?.querySelector('input')?.focus();
};

const check = () => {
    result.value = answers.value.map((answer, index) => {
        const part = currentTask.value?.find((part) => {
            return typeof part !== 'string' && part.inputKey === index;
        });
        if (typeof part !== 'object' || part.type !== 'morpheme' || pronoun.value === null) {
            return { isCorrect: false };
        }
        const values = pronoun.value.toMorphemeValues()[part.morpheme];
        const isCorrect = values.some((value) => value.spelling.toLowerCase() === answer.toLowerCase());
        const solution = values[0];
        return { isCorrect, solution };
    });
    tasksAnswered.value += 1;
    if (result.value?.every((result) => result.isCorrect)) {
        tasksAnsweredCorrectly.value += 1;
    }
};

const finish = () => {
    currentTask.value = undefined;
};

const buttonAction = computed(() => {
    if (tasks.value.length === 0) {
        return { type: 'start', run: start };
    } else if (result.value === undefined) {
        return { type: 'check', run: check };
    } else if (tasks.value.length > tasksAnswered.value) {
        return { type: 'next', run: nextTask };
    } else if (currentTask.value !== undefined) {
        return { type: 'finish', run: finish };
    } else {
        return { type: 'restart', run: start };
    }
});

onKeyStroke('Enter', () => buttonAction.value.run());
</script>

<template>
    <Page>
        <h2>
            <Icon v="dumbbell" />
            <T>pronouns.exercise.header</T>
        </h2>

        <section>
            <div class="card">
                <div class="card-header">
                    <template v-if="pronoun && pronoun.kind !== 'interchangeable'">
                        <NuxtLink :to="`/${pronoun.canonicalName}`">
                            <Spelling escape :text="pronoun.name()" /><small v-if="pronoun.smallForm">/<Spelling :text="pronoun.morphemes[pronoun.smallForm][0].spelling" /></small>
                        </NuxtLink>
                    </template>
                    <template v-else-if="pronoun">
                        <template v-for="(memberPronoun, index) of pronoun.memberPronouns" :key="index">
                            <NuxtLink :to="`/${memberPronoun.canonicalName}`">
                                <Spelling :text="memberPronoun.name()" escape />
                            </NuxtLink>
                            <span v-if="index < pronoun.memberPronouns.length - 1"><Spelling :text="glue" /></span>
                        </template>
                    </template>
                    <T v-if="tasks.length > 0" :params="{ count: tasksAnsweredCorrectly }">pronouns.exercise.tasks.correct</T><T v-if="tasks.length - tasksAnswered > 0" :params="{ count: tasks.length - tasksAnswered }">pronouns.exercise.tasks.left</T>
                </div>
                <div ref="form" class="card-body">
                    <template v-if="tasks.length === 0">
                        <T>pronouns.exercise.intro</T>
                    </template>
                    <template v-else-if="currentTask !== undefined">
                        <template v-for="(part, index) of currentTask" :key="index">
                            <Spelling v-if="typeof part === 'string'" :text="part" />
                            <input
                                v-else-if="result === undefined"
                                v-model="answers[part.inputKey]"
                                class="form-control form-input p-0"
                                maxlength="24"
                            >
                            <span v-else-if="result[part.inputKey].isCorrect" class="text-bg-success p-1 rounded">
                                <Spelling :text="answers[part.inputKey]" />
                                <Icon v="check" />
                            </span>
                            <span v-else class="text-bg-danger p-1 rounded">
                                <Spelling :text="answers[part.inputKey]" class="text-decoration-line-through" />
                                <Spelling v-if="result[part.inputKey].solution" :text="result[part.inputKey].solution!.spelling" />
                                <Icon v="times" />
                            </span>
                        </template>
                    </template>
                    <template v-else>
                        <PronounsShortBanner :pronoun="pronoun!" />
                        <T v-if="tasksAnsweredCorrectly === totalTasks">pronouns.exercise.evaluation.perfect</T>
                        <T v-else-if="tasksAnsweredCorrectly >= totalTasks / 2">pronouns.exercise.evaluation.good</T>
                        <T v-else>pronouns.exercise.evaluation.poor</T>
                    </template>
                </div>
                <div class="card-footer">
                    <button
                        type="button"
                        class="btn w-100"
                        :class="buttonAction.type !== 'restart' ? 'btn-primary' : 'btn-outline-primary'"
                        @click="buttonAction.run()"
                    >
                        <T>pronouns.exercise.action.{{ buttonAction.type }}</T>
                    </button>
                </div>
            </div>
        </section>
    </Page>
</template>
