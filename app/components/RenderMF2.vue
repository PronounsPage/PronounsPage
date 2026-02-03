<script setup lang="ts">
// circumvent translator, if a message in MF2 format is already known (eg. custom locale events)

const props = withDefaults(defineProps<{
    text: string;
    params?: Record<string, string | number>;
}>(), {
    params: () => ({}),
});

const { $translator: translator } = useNuxtApp();
const renderMessageParts = useMessagePartsRenderer();

const render = () => renderMessageParts(
    translator.getMessageFormat('', props.text).formatToParts(props.params),
    {},
    {},
);
</script>

<template>
    <render />
</template>
