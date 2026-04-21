<script setup lang="ts">
import { MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';

const props = defineProps<{
    reaction: string;
    title: string;
}>();

const emit = defineEmits<{
    confirm: [comment: string];
    cancel: [];
}>();

const { $user } = useNuxtApp();

const comment = ref('');

const isNegative = computed(() => MUTUAL_AID_REACTIONS[props.reaction]?.isNegative ?? false);

const canSubmit = computed(() => !isNegative.value || comment.value.trim().length > 0);

const submitReaction = () => {
    if (!canSubmit.value) {
        return;
    }
    emit('confirm', comment.value.trim());
};
</script>

<template>
    <DialogueBox
        :colour="isNegative ? 'danger' : 'primary'"
        @confirm="$user() ? submitReaction() : emit('cancel')"
        @cancel="emit('cancel')"
    >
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
            <template v-if="$user()">
                <div class="mb-3">
                    <label class="form-label">
                        <T v-if="isNegative">mutualAid.reactions.commentRequired</T>
                        <T v-else>mutualAid.reactions.comment</T>
                    </label>
                    <textarea v-model="comment" class="form-control" rows="3"></textarea>
                </div>
            </template>
            <p v-else class="py-5 text-center">
                <T>links.blogReactAuthRequired</T>
            </p>
        </template>
        <template v-if="$user()" #footer>
            <button type="button" class="btn btn-outline-dark" @click="emit('cancel')">
                {{ $t('confirm.dismiss') }}
            </button>
            <button
                type="button"
                :class="['btn', isNegative ? 'btn-danger' : 'btn-primary']"
                :disabled="!canSubmit"
                @click="submitReaction"
            >
                {{ $t('mutualAid.reactions.submit') }}
            </button>
        </template>
    </DialogueBox>
</template>
