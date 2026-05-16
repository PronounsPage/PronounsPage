<script setup lang="ts">
import { MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';

const props = defineProps<{
    flyerId: string;
    reaction: string;
    title: string;
}>();

const emit = defineEmits<{ close: [] }>();

const { data: entries, status } = useFetch<{ username: string; comment: string | null }[]>(
    `/api/mutual-aid/reactions/${props.flyerId}/${props.reaction}`,
    { lazy: true },
);
</script>

<template>
    <DialogueBox @confirm="emit('close')" @cancel="emit('close')">
        <template #header>
            <div>
                <p class="h5 modal-title">
                    <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                    <T>mutualAid.reactions.{{ reaction }}.action</T>
                </p>
                <p class="text-muted small mb-0">
                    {{ title }}
                </p>
            </div>
        </template>
        <template #body>
            <div v-if="status === 'pending'" class="text-center py-4">
                <Spinner />
            </div>
            <ul v-else-if="entries?.length" class="list-unstyled mb-0">
                <li v-for="entry in entries" :key="entry.username" class="mb-2">
                    <NuxtLink :to="`/@${entry.username}`">@{{ entry.username }}</NuxtLink>
                    <span v-if="entry.comment" class="text-muted ms-2 small">{{ entry.comment }}</span>
                </li>
            </ul>
        </template>
    </DialogueBox>
</template>
