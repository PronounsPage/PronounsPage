<script setup lang="ts" generic="T extends {value: string, opinion: string}">
import opinions from '#shared/opinions.ts';
import type { OpinionWithDescription } from '#shared/opinions.ts';

const props = withDefaults(defineProps<{
    prototype: T;
    group?: string;
    validation?: (value: T['value']) => string | null;
    customOpinions: OpinionWithDescription[];
    maxlength?: number;
    maxitems?: number;
}>(), {
    maxlength: 32,
});

const modelValue = defineModel<T[]>();

const showOpinionSelector = ref(false);

const validate = (value: T) => {
    if (!getIcon(value.opinion)) {
        return 'profile.opinions.validation.invalidOpinion';
    }

    if (!value.value) {
        return null;
    }

    return props.validation?.(value.value);
};

const getIcon = (opinion: string) => {
    if (Object.hasOwn(opinions, opinion)) {
        return opinions[opinion].icon;
    }
    for (const op of props.customOpinions) {
        if (op.icon === opinion) {
            return opinion;
        }
    }

    return '';
};
</script>

<template>
    <ListInput v-model="modelValue" :prototype="prototype" :group="group" :maxitems="maxitems">
        <template #default="s">
            <button
                type="button"
                :class="['btn', 'btn-outline-secondary', showOpinionSelector === s.i ? 'btn-secondary text-white border' : validate(s.val) ? 'btn-outline-danger' : '']"
                @click="showOpinionSelector = showOpinionSelector === s.i ? false : s.i"
            >
                <Icon :v="getIcon(s.val.opinion)" />
            </button>
            <input v-model="s.val.value" :class="['form-control', 'mw-input', validate(s.val) ? 'border-danger' : '']" required :maxlength="maxlength" @keyup="s.update(s.val)">
            <slot name="additional" :val="s.val"></slot>

            <div v-if="showOpinionSelector === s.i" class="bg-light border rounded hanging shadow shadow-lg">
                <ul class="list-unstyled icons-list p-1 text-center mb-0">
                    <li
                        v-for="(opinion, key) in opinions"
                        :key="key"
                        class="list-inline-item"
                    >
                        <button
                            type="button"
                            :class="['btn', key === s.val.opinion ? 'btn-dark' : 'btn-outline-dark', 'border-0 my-2']"
                            @click="s.val.opinion = key; showOpinionSelector = false"
                        >
                            <Icon :v="opinion.icon" />
                        </button>
                    </li>
                </ul>
                <ul v-if="customOpinions.length" class="list-unstyled icons-list p-1 text-center mb-0">
                    <li
                        v-for="opinion in customOpinions"
                        :key="opinion.icon"
                        class="list-inline-item"
                    >
                        <button
                            type="button"
                            :class="['btn', opinion.icon === s.val.opinion ? 'btn-dark' : 'btn-outline-dark', 'border-0 my-2']"
                            @click="s.val.opinion = opinion.icon; showOpinionSelector = false"
                        >
                            <Icon :v="opinion.icon" />
                        </button>
                    </li>
                </ul>
            </div>
        </template>
        <template #validation="s">
            <p v-if="validate(s.val)" class="small text-danger">
                <Icon v="exclamation-triangle" />
                <span class="ml-1">{{ $t(validate(s.val)!) }}</span>
            </p>
        </template>
    </ListInput>
</template>

<style lang="scss" scoped>
    @import "~/assets/variables";

    .hanging {
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        max-width: 300px;
        z-index: 5000;
    }
</style>
