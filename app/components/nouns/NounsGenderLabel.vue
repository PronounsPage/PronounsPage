<script setup lang="ts">
import { neutralGenderNameInjectionKey } from '~~/shared/injectionKeys.ts';
import { iconNamesByGender, longIdentifierByGender } from '~~/shared/nouns.ts';
import type { Gender } from '~~/shared/nouns.ts';

const props = defineProps<{
    gender: Gender;
    concise?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const neutralGenderName = inject(neutralGenderNameInjectionKey, undefined);

const iconName = computed((): string => {
    return iconNamesByGender[props.gender];
});
const longIdentifier = computed((): string => {
    return longIdentifierByGender[props.gender];
});
const name = computed((): string => {
    if (props.gender === 'neutr' && neutralGenderName !== undefined) {
        return neutralGenderName;
    }
    return translator.translate(`nouns.${longIdentifier.value}`);
});
</script>

<template>
    <Tooltip v-if="concise" :text="name">
        <Icon :v="iconName" />
    </Tooltip>
    <div v-else class="text-nowrap">
        <Icon :v="iconName" />
        <span>{{ name }}</span>
    </div>
</template>
