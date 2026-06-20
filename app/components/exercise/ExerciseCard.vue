<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import { useNuxtApp } from '#app';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { calculateCorrectTasks } from '~/src/exercise.ts';
import type { Task } from '~/src/exercise.ts';

const props = defineProps<{
    pronoun: PronounOrInterchangeablePronoun;
    tasks: Task[];
}>();

const emit = defineEmits<{
    finish: [];
}>();

const { $translator: translator } = useNuxtApp();

const glue = ` ${translator.translate('pronouns.or')} `;

const tasksAnswered = computed(() => props.tasks.filter((task) => task.answers !== undefined).length);
const tasksAnsweredCorrectly = computed(() => calculateCorrectTasks(props.tasks));

const answers = ref<string[]>([]);

const currentTask = ref<Task | undefined>();

const form = useTemplateRef('form');

const nextTask = async () => {
    if (props.tasks.length <= tasksAnswered.value) {
        return;
    }
    currentTask.value = props.tasks[tasksAnswered.value];
    answers.value = currentTask.value.parts.filter((part) => typeof part !== 'string').map(() => '');
    await nextTick();
    form.value?.querySelector('input')?.focus();
};

onMounted(() => nextTask());

const check = () => {
    currentTask.value!.answers = answers.value.map((answer, index) => {
        const part = currentTask.value?.parts.find((part) => {
            return typeof part !== 'string' && part.inputKey === index;
        });
        if (typeof part !== 'object' || part.type !== 'morpheme') {
            return { isCorrect: false };
        }
        const values = props.pronoun.toMorphemeValues()[part.morpheme];
        const isCorrect = values.some((value) => value.spelling.toLowerCase() === answer.toLowerCase());
        const solution = values[0];
        return { isCorrect, solution };
    });
};

const buttonAction = computed(() => {
    if (currentTask.value?.answers === undefined) {
        return { type: 'check', run: check };
    } else if (props.tasks.length > tasksAnswered.value) {
        return { type: 'next', run: nextTask };
    } else {
        return { type: 'finish', run: () => emit('finish') };
    }
});

onKeyStroke('Enter', () => buttonAction.value.run());
</script>

<template>
    <div class="card">
        <div class="card-header">
            <template v-if="pronoun.kind !== 'interchangeable'">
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
            <T :params="{ count: tasksAnsweredCorrectly }">pronouns.exercise.tasks.correct</T><T :params="{ count: tasks.length - tasksAnswered }">pronouns.exercise.tasks.left</T>
        </div>
        <div v-if="currentTask" ref="form" class="card-body">
            <template v-for="(part, index) of currentTask.parts" :key="index">
                <Spelling v-if="typeof part === 'string'" :text="part" />
                <input
                    v-else-if="currentTask.answers === undefined"
                    v-model="answers[part.inputKey]"
                    class="form-control form-input p-0"
                    maxlength="24"
                >
                <span v-else-if="currentTask.answers[part.inputKey].isCorrect" class="text-bg-success p-1 rounded">
                    <Spelling :text="answers[part.inputKey]" />
                    <Icon v="check" />
                </span>
                <span v-else class="text-bg-danger p-1 rounded">
                    <Spelling :text="answers[part.inputKey]" class="text-decoration-line-through" />
                    <Spelling v-if="currentTask.answers[part.inputKey].solution" :text="currentTask.answers[part.inputKey].solution!.spelling" />
                    <Icon v="times" />
                </span>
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
</template>
