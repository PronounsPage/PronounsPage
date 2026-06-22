<script setup lang="ts">
import { escapePronunciationString } from '#shared/helpers.ts';
import { getPronunciationStringFromMorphemeValue } from '#shared/language/morphemes.ts';
import type { Task } from '~/src/exercise.ts';

const props = defineProps<{
    task: Task;
}>();

const answers = defineModel<string[]>();

const config = useConfig();

const pronunciation = computed(() => {
    const pronunciationParts = props.task.parts.map((part) => {
        if (typeof part === 'string') {
            return escapePronunciationString(part);
        }
        switch (part.type) {
            case 'morpheme': {
                const answer = props.task.answers?.[part.inputKey];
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
</script>

<template>
    <template v-for="(part, index) of task.parts" :key="index">
        <Spelling v-if="typeof part === 'string'" :text="part" />
        <template v-else-if="task.answers === undefined">
            <input
                v-if="answers"
                v-model="answers[part.inputKey]"
                class="form-control d-inline text-center w-auto p-0"
                maxlength="24"
            >
        </template>
        <span v-else-if="task.answers[part.inputKey].isCorrect" class="text-bg-success p-1 rounded">
            <Spelling :text="task.answers[part.inputKey].value" />
            <Icon v="check" />
        </span>
        <span v-else class="text-bg-danger p-1 rounded">
            <Spelling :text="task.answers[part.inputKey].value" class="text-decoration-line-through" />
            <Spelling v-if="task.answers[part.inputKey].solution" :text="task.answers[part.inputKey].solution!.spelling" />
            <Icon v="times" />
        </span>
    </template>
    <Pronunciation v-if="task.answers !== undefined && pronunciation" :pronunciation />
</template>
