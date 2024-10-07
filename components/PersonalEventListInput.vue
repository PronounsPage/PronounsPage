<script setup lang="ts">
import type { CustomEvent } from '~/src/calendar/helpers.ts';

defineProps<{
    maxitems: number,
}>();

const modelValue = defineModel<CustomEvent[]>();

const maxDaysInMonths: Record<number, number> = {
    1: 31,
    2: 29,
    3: 31,
    4: 30,
    5: 31,
    6: 30,
    7: 31,
    8: 31,
    9: 30,
    10: 31,
    11: 30,
    12: 31,
};

const prototype = () => {
    return { name: '', month: '', day: '', comment: '' };
};

const validation = (v: CustomEvent): string | null => {
    if (JSON.stringify(v) === JSON.stringify(prototype())) {
        return null;
    }

    if (!v.name) {
        return 'profile.calendar.customEvents.validation.missingName';
    }
    if (!v.month || !v.day) {
        return 'profile.calendar.customEvents.validation.missingDate';
    }
    if (v.day < 1 || v.day > maxDaysInMonths[v.month]) {
        return 'profile.calendar.customEvents.validation.invalidDate';
    }

    return null;
};
</script>

<template>
    <ListInput
        v-model="modelValue"
        :prototype="prototype()"
        :maxitems="maxitems"
        disable-sorting
    >
        <template #default="s">
            <input
                v-model="s.val.name"
                class="form-control"
                required
                maxlength="24"
                :placeholder="$t('profile.calendar.customEvents.name')"
                @keyup="s.update(s.val)"
                @paste="$nextTick(() => s.update(s.val))"
                @change="s.update(s.val)"
            >
            <select v-model="s.val.month" class="form-control" @change="s.update(s.val)">
                <option value="">
                    {{ $t('profile.calendar.customEvents.month') }}
                </option>
                <option v-for="i in 12" :key="i" :value="i">
                    {{ $t(`calendar.months.${i}`) }}
                </option>
            </select>
            <select v-model="s.val.day" class="form-control" @change="s.update(s.val)">
                <option value="">
                    {{ $t('profile.calendar.customEvents.day') }}
                </option>
                <option v-for="i in maxDaysInMonths[s.val.month] || 0" :key="i" :value="i">
                    {{ i }}
                </option>
            </select>
            <input
                v-model="s.val.comment"
                class="form-control"
                maxlength="128"
                :placeholder="$t('profile.calendar.customEvents.comment')"
                @keyup="s.update(s.val)"
                @paste="$nextTick(() => s.update(s.val))"
                @change="s.update(s.val)"
            >
        </template>
        <template #validation="s">
            <p v-if="validation(s.val)" class="small text-danger">
                <Icon v="exclamation-triangle" />
                <span class="ml-1">{{ $t(validation(s.val)!) }}</span>
            </p>
        </template>
    </ListInput>
</template>
