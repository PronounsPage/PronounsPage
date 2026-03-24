<script setup lang="ts">
import opinions, { colours, sentiments, styles } from '#shared/opinions.ts';
import type { Opinion } from '#shared/opinions.ts';

const props = defineProps<{
    readonly?: boolean;
    maxitems?: number | undefined;
}>();

const modelValue = defineModel<Opinion[]>({ required: true });

const showIconSelector = ref(false);

const prototype = (): Opinion => {
    return { icon: '', description: '', colour: undefined, style: undefined, sentiment: undefined };
};

const skipIcons = [...Object.values(opinions).map((op) => op.icon), 'ad', 'helicopter', 'meh'];

const validation = (v: Opinion) => {
    if (JSON.stringify(v) === JSON.stringify(prototype())) {
        return null;
    }

    if (!v.icon) {
        return 'profile.opinions.validation.missingIcon';
    }
    if (!v.description) {
        return 'profile.opinions.validation.missingDescription';
    }
    if (modelValue.value.filter((el) => el.icon === v.icon).length > 1) {
        return 'profile.opinions.validation.duplicateIcon';
    }
    if (modelValue.value.filter((el) => el.description === v.description).length > 1) {
        return 'profile.opinions.validation.duplicateDescription';
    }
    if (v.description.match(/\bkys\b/i) || v.description.match(/\bkill\b/i)) {
        return 'profile.opinions.validation.kys';
    }

    return null;
};
</script>

<template>
    <ListInput v-model="modelValue" :prototype="prototype()" :readonly :maxitems item-class="d-grid grid-opinion-list-input">
        <template #default="s">
            <button
                type="button"
                :class="['btn', props.readonly ? 'btn-light border' : 'btn-outline-secondary', showIconSelector === s.i ? 'btn-secondary text-white border' : '']"
                :disabled="readonly"
                aria-labelledby="label-opinion-icon"
                @click="showIconSelector = showIconSelector === s.i ? false : s.i"
            >
                <Icon :v="s.val.icon" />
            </button>
            <input
                v-model="s.val.description"
                class="form-control"
                :disabled="readonly"
                required
                maxlength="36"
                aria-labelledby="label-opinion-description"
                @keyup="s.update(s.val)"
                @paste="$nextTick(() => s.update(s.val))"
                @change="s.update(s.val)"
            >
            <select
                v-model="s.val.colour"
                :class="['form-control', s.val.colour ? `colour-${s.val.colour}` : '']"
                :disabled="readonly"
                aria-labelledby="label-opinion-colour"
                @change="s.update(s.val)"
            >
                <option v-for="colour in colours" :key="colour" :value="colour">
                    {{ $t(`profile.opinions.colours.${colour || '_'}`) }}
                </option>
            </select>
            <select
                v-model="s.val.style"
                class="form-control col-start-3 col-start-md-auto"
                :class="s.val.style !== 'spoiler' ? s.val.style : ''"
                :disabled="readonly"
                aria-labelledby="label-opinion-style"
                @change="s.update(s.val)"
            >
                <option v-for="st in styles" :key="st" :value="st">
                    {{ $t(`profile.opinions.styles.${st || '_'}`) }}
                </option>
            </select>
            <select
                v-model="s.val.sentiment"
                class="form-control"
                :class="s.val.sentiment !== undefined ? '' : 'text-muted'"
                :disabled="readonly"
                aria-labelledby="label-opinion-sentiment"
                @change="s.update(s.val)"
            >
                <option :value="undefined" disabled>
                    {{ $t('crud.select') }}
                </option>
                <option v-for="sentiment of sentiments" :key="sentiment ?? '_'" :value="sentiment">
                    {{ $t(`profile.opinions.sentiments.${sentiment}`) }}
                </option>
            </select>

            <IconSelector
                v-if="showIconSelector === s.i"
                class="hanging shadow shadow-lg border"
                :skip-icons="skipIcons"
                @change="(icon) => {
                    s.update({ ...s.val, icon });
                    showIconSelector = false;
                }"
            />
        </template>
        <template #validation="s">
            <p v-if="validation(s.val)" class="small text-danger">
                <Icon v="exclamation-triangle" />
                <span class="ml-1">{{ $t(validation(s.val)!) }}</span>
            </p>
        </template>
    </ListInput>
</template>

<style lang="scss" scoped>
@import "~/assets/variables";

// TODO
select > option.small {
    font-size: $small-font-size !important;
}

.hanging {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    max-width: 500px;
    z-index: 5000;
}
</style>
