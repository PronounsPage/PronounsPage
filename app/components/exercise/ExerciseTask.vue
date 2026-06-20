<script setup lang="ts">
import type { Task } from '~/src/exercise.ts';

defineProps<{
    task: Task;
}>();

const answers = defineModel<string[]>();
</script>

<template>
    <template v-for="(part, index) of task.parts" :key="index">
        <Spelling v-if="typeof part === 'string'" :text="part" />
        <template v-else-if="task.answers === undefined">
            <input
                v-if="answers"
                v-model="answers[part.inputKey]"
                class="form-control form-input p-0"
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
</template>
