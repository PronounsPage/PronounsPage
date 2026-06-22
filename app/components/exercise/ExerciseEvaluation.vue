<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import { calculateCorrectTasks, totalTasks } from '~/src/exercise.ts';
import type { Task } from '~/src/exercise.ts';

const props = defineProps<{
    pronoun: PronounOrInterchangeablePronoun;
    tasks: Task[];
}>();

const emit = defineEmits<{
    restart: [];
}>();

const tasksAnsweredCorrectly = computed(() => calculateCorrectTasks(props.tasks));

onKeyStroke('Enter', () => emit('restart'));
</script>

<template>
    <div class="card">
        <div class="card-header">
            <div
                class="d-flex gap-1 flex-wrap justify-content-center"
                :title="$t('exercise.tasks.correct', { count: tasksAnsweredCorrectly })"
            >
                <ExerciseTaskStatus v-for="(task, index) of tasks" :key="index" :task />
            </div>
        </div>
        <div ref="form" class="card-body">
            <PronounsShortBanner :pronoun />
            <T v-if="tasksAnsweredCorrectly >= 0.8 * totalTasks">exercise.evaluation.great</T>
            <T v-else-if="tasksAnsweredCorrectly >= 0.4 * totalTasks">exercise.evaluation.good</T>
            <T v-else>exercise.evaluation.poor</T>
        </div>
        <ul>
            <li v-for="(task, index) of tasks" :key="index" class="py-1">
                <ExerciseTask :task />
            </li>
        </ul>
        <div class="card-footer">
            <button
                type="button"
                class="btn btn-outline-primary w-100"
                @click="emit('restart')"
            >
                <T>exercise.action.restart</T>
            </button>
        </div>
    </div>
</template>
