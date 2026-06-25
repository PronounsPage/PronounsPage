<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import { useNuxtApp } from '#app';
import { autoplayPronunciationInjectionKey } from '#shared/injectionKeys.ts';
import type { PronounOrInterchangeablePronoun } from '#shared/pronouns/pronoun.ts';
import correctSoundUrl from '~/assets/sounds/correct.mp3';
import wrongSoundUrl from '~/assets/sounds/wrong.mp3';
import ExerciseTask from '~/components/exercise/ExerciseTask.vue';
import { calculateCorrectTasks } from '~/src/exercise.ts';
import type { SoundSetting, Task } from '~/src/exercise.ts';

const props = defineProps<{
    pronoun: PronounOrInterchangeablePronoun;
    tasks: Task[];
}>();

const emit = defineEmits<{
    finish: [];
}>();

const soundSetting = defineModel<SoundSetting>('soundSetting');

const { $translator: translator } = useNuxtApp();

provide(autoplayPronunciationInjectionKey, computed(() => soundSetting.value === 'read'));

const glue = ` ${translator.translate('pronouns.or')} `;

const tasksAnswered = computed(() => props.tasks.filter((task) => task.answers !== undefined).length);
const tasksAnsweredCorrectly = computed(() => calculateCorrectTasks(props.tasks));

const answers = ref<string[]>([]);
const focussedAnswerIndex = ref<number | undefined>(undefined);

const currentTask = ref<Task | undefined>();

const taskForm = useTemplateRef('taskForm');

const nextTask = async () => {
    if (props.tasks.length <= tasksAnswered.value) {
        return;
    }
    currentTask.value = props.tasks[tasksAnswered.value];
    answers.value = currentTask.value.parts.filter((part) => typeof part !== 'string').map(() => '');
    await nextTick();
    taskForm.value?.focusInput(0);
};

onMounted(() => nextTask());

const sounds = {
    correct: new Audio(correctSoundUrl),
    wrong: new Audio(wrongSoundUrl),
};

const check = () => {
    currentTask.value!.answers = answers.value.map((answer, index) => {
        const item = currentTask.value?.partsWithAnswerIndex.find(({ answerIndex }) => {
            return answerIndex === index;
        });
        if (item?.answerIndex === undefined) {
            return { value: answer, isCorrect: false };
        }
        if (item.part.type !== 'morpheme') {
            return { value: answer, isCorrect: false };
        }
        const values = props.pronoun.toMorphemeValues()[item.part.morpheme];
        const matching = values.find((value) => value.spelling.toLowerCase() === answer.toLowerCase());
        return { value: answer, isCorrect: matching !== undefined, solution: matching ?? values[0] };
    });
    if (soundSetting.value !== 'muted') {
        playSoundEffect();
    }
};

const playSoundEffect = () => {
    if (currentTask.value?.answers === undefined) {
        return;
    }
    const isCorrect = currentTask.value.answers.every((answer) => answer.isCorrect);
    const sound = isCorrect ? sounds.correct : sounds.wrong;
    sound.currentTime = 0;
    sound.play();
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

onKeyStroke('Enter', () => {
    if (focussedAnswerIndex.value !== undefined && focussedAnswerIndex.value < answers.value.length - 1) {
        taskForm.value?.focusInput(focussedAnswerIndex.value + 1);
    } else {
        buttonAction.value.run();
    }
});

const activeTaskIndex = computed(() => {
    return tasksAnswered.value - (currentTask.value?.answers === undefined ? 0 : 1);
});
</script>

<template>
    <div class="card">
        <div class="card-header d-grid grid-cols-2 grid-cols-lg-4 gap-2 align-items-center grid-flow-dense">
            <div class="basis-0 flex-grow-1">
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
            </div>
            <div
                class="d-flex col-span-2 gap-1 flex-wrap justify-content-center"
                :title="$t('exercise.tasks.correct', { count: tasksAnsweredCorrectly }) + $t('exercise.tasks.left', { count: tasks.length - tasksAnswered })"
            >
                <ExerciseTaskStatus v-for="(task, index) of tasks" :key="index" :task :active="index === activeTaskIndex" />
            </div>
            <div class="basis-0 flex-grow-1 text-end" style="order: 1">
                <ExerciseSoundSettingSwitch v-model="soundSetting" small />
            </div>
        </div>
        <div v-if="currentTask" class="card-body py-5">
            <ExerciseTask
                ref="taskForm"
                v-model:answers="answers"
                v-model:focussed-answer-index="focussedAnswerIndex"
                :task="currentTask"
            />
        </div>
        <div class="card-footer">
            <button
                type="button"
                class="btn w-100"
                :class="buttonAction.type !== 'restart' ? 'btn-primary' : 'btn-outline-primary'"
                @click="buttonAction.run()"
            >
                <T>exercise.action.{{ buttonAction.type }}</T>
            </button>
        </div>
    </div>
</template>
