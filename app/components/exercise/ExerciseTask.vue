<script setup lang="ts">
import { escapePronunciationString } from '#shared/helpers.ts';
import { getPronunciationStringFromMorphemeValue } from '#shared/language/morphemes.ts';
import type { Task } from '~/src/exercise.ts';

const props = defineProps<{
    task: Task;
}>();

const answers = defineModel<string[]>('answers');
const focussedAnswerIndex = defineModel<number | undefined>('focussedAnswerIndex');

const config = useConfig();

const pronunciation = computed(() => {
    const pronunciationParts = props.task.partsWithAnswerIndex.map((item) => {
        if (item.answerIndex === undefined) {
            return escapePronunciationString(item.part);
        }
        switch (item.part.type) {
            case 'morpheme': {
                const answer = props.task.answers?.[item.answerIndex];
                return getPronunciationStringFromMorphemeValue(config, answer?.solution);
            }
            case 'noun':
                return false;
        }
    });
    if (pronunciationParts.some((part) => part === false)) {
        return undefined;
    }
    return pronunciationParts.join('');
});

const answerInputs = useTemplateRef('answerInputs');

defineExpose({
    focusInput(answerIndex: number) {
        answerInputs.value?.[answerIndex]?.focus();
    },
});
</script>

<template>
    <template v-for="(item, index) of task.partsWithAnswerIndex" :key="index">
        <Spelling v-if="item.answerIndex === undefined" :text="item.part" />
        <template v-else-if="task.answers === undefined">
            <input
                v-if="answers"
                ref="answerInputs"
                v-model="answers[item.answerIndex]"
                class="form-control d-inline text-center w-auto p-0"
                :size="answers[item.answerIndex].length || 1"
                maxlength="24"
                :enterkeyhint="item.answerIndex < answers.length - 1 ? 'next' : 'enter'"
                @focus="focussedAnswerIndex = item.answerIndex"
                @blur="focussedAnswerIndex = undefined"
            >
        </template>
        <span v-else-if="task.answers[item.answerIndex].isCorrect" class="text-bg-success p-1 rounded text-nowrap">
            <Spelling v-if="item.part.type === 'morpheme'" :text="item.part.getSpelling(task.answers[item.answerIndex].solution)" />
            <Icon v="check" />
        </span>
        <span v-else class="text-bg-danger p-1 rounded text-nowrap">
            <Spelling :text="task.answers[item.answerIndex].value" class="text-decoration-line-through" />
            <Spelling v-if="item.part.type === 'morpheme'" :text="item.part.getSpelling(task.answers[item.answerIndex].solution)" />
            <Icon v="times" />
        </span>
    </template>
    <Pronunciation v-if="task.answers !== undefined && pronunciation" :pronunciation />
</template>
