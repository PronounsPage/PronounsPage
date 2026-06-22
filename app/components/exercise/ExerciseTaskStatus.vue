<script setup lang="ts">
import type { Task } from '~/src/exercise.ts';

const props = defineProps<{
    task: Task;
    active?: boolean;
}>();

const status = computed(() => {
    if (props.task.answers === undefined) {
        return 'unanswered';
    } else if (props.task.answers.every((answer) => answer.isCorrect)) {
        return 'correct';
    } else {
        return 'incorrect';
    }
});
</script>

<template>
    <div
        class="border border-2 rounded"
        :class="[
            active ? 'border-primary' : status === 'correct' ? 'border-success' : status === 'incorrect' ? 'border-danger' : 'border-secondary',
            status === 'correct' ? 'text-bg-success' : status === 'incorrect' ? 'text-bg-danger' : '',
        ]"
    >
        <Icon v-if="status === 'correct'" v="check" />
        <Icon v-else-if="status === 'incorrect'" v="times" />
    </div>
</template>

<style scoped lang="scss">
div {
  width: 2rem;
  height: 2rem;
  padding: 0.25rem;
}
</style>
