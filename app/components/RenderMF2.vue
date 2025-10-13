<script setup lang="ts">
// circumvent translator, if a message in MF2 format is already known (eg. custom locale events)
// TODO DRY
// TODO types
import { MessageFormat } from 'messageformat';

const props = defineProps<{
    text: string;
}>();

const parts = ref<any>([]);

try {
    const messageFormat = new MessageFormat(undefined, props.text);
    parts.value = messageFormat.formatToParts({});
} catch (caughtError) {
    parts.value = [];
}

const renderMessageParts = useMessagePartsRenderer();
const render = () => renderMessageParts(parts.value, {}, {});
</script>

<template>
    <render />
</template>
