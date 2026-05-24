<script setup lang="ts">
const SORTED_GOALS = [
    { target: 1000, label: 'half-ads' },
    { target: 5000, label: 'most-ads' },
];

const { data: publicStats } = await useFetch('/api/admin/stats/public');
const activeSubscriptions = computed(() => publicStats.value?.subscriptions);

const nextGoal = computed(() => {
    if (activeSubscriptions.value === undefined) {
        return undefined;
    }
    return SORTED_GOALS.find((g) => g.target > activeSubscriptions.value!) ??
        SORTED_GOALS[SORTED_GOALS.length - 1];
});

const goalProgress = computed(() => {
    if (nextGoal.value === undefined || activeSubscriptions.value === undefined) {
        return 0;
    }

    const progress = Math.min(100, Math.round((activeSubscriptions.value / nextGoal.value.target) * 100));

    return Math.max(3, progress); // otherwise it doesn't look like a progress bar
});
</script>

<template>
    <div v-if="nextGoal !== undefined" class="mt-4">
        <div class="position-relative goal-progress">
            <div class="progress">
                <div
                    class="progress-bar"
                    role="progressbar"
                    :style="{ width: `${goalProgress}%` }"
                    :aria-valuenow="goalProgress"
                    aria-valuemin="0"
                    aria-valuemax="100"
                ></div>
            </div>
            <div class="text-end mt-2 goal-label small">
                <T :params="{ target: nextGoal.target }">supporter.goals.next</T>
                <Icon v="chevron-up" />
                <br/>
                <T>supporter.goals.{{ nextGoal.label }}</T>
            </div>
        </div>
    </div>
</template>
