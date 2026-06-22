<script setup lang="ts">
import { soundSettings } from '~/src/exercise.ts';
import type { SoundSetting } from '~/src/exercise.ts';

defineProps<{
    small?: boolean;
}>();

const soundSetting = defineModel<SoundSetting>();

const soundSettingIcons: Record<SoundSetting, string> = {
    muted: 'volume-mute',
    sound: 'volume-up',
    read: 'headphones',
};
</script>

<template>
    <div class="btn-group" :class="small ? '' : 'w-100'" role="group">
        <button
            v-for="value of soundSettings"
            :key="value"
            type="button"
            class="btn basis-0"
            :class="soundSetting === value ? 'btn-secondary' : 'btn-outline-secondary'"
            :title="small ? $t(`exercise.sound.${value}`) : undefined"
            :aria-pressed="soundSetting === value"
            @click="soundSetting = value"
        >
            <Icon :v="soundSettingIcons[value]" />
            <T v-if="!small">exercise.sound.{{ value }}</T>
        </button>
    </div>
</template>
