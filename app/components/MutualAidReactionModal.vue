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
    <div class="modal d-block-force modal-shown" @click.self="emit('cancel')">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document">
            <div class="modal-content shadow">
                <div class="modal-header">
                    <div>
                        <p class="h5 modal-title">
                            <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                            <T>mutualAid.reactions.{{ reaction }}.action</T>
                        </p>
                        <p class="text-muted small mb-0">{{ title }}</p>
                    </div>
                </div>
                <template v-if="$user()">
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">
                                <T v-if="isNegative">mutualAid.reactions.commentRequired</T>
                                <T v-else>mutualAid.reactions.comment</T>
                            </label>
                            <textarea
                                v-model="comment"
                                class="form-control"
                                rows="3"
                            />
                        </div>
                    </div>
                    <div class="modal-footer">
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
                    </div>
                </template>
                <template v-else>
                    <div class="modal-body">
                        <p class="py-5 text-center">
                            <T>links.blogReactAuthRequired</T>
                        </p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-primary" @click="emit('cancel')">
                            {{ $t('confirm.ok') }}
                        </button>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>
