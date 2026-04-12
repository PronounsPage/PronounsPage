<script setup lang="ts">
import { clearUrl, PermissionAreas } from '#shared/helpers.ts';
import { MUTUAL_AID_CATEGORIES, MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';
import type { MutualAidFlyer } from '#shared/mutualAid.ts';

const props = defineProps<{
    flyer: MutualAidFlyer;
}>();

const { $isGranted } = useNuxtApp();
const isModerator = $isGranted(PermissionAreas.Community);

const dialogue = useDialogue();

const approved = ref(props.flyer.approved);
const isRemoved = ref(false);

const approve = async () => {
    await dialogue.postWithAlertOnError(`/api/mutual-aid/approve/${props.flyer.id}`);
    approved.value = true;
};

const hide = async () => {
    await dialogue.postWithAlertOnError(`/api/mutual-aid/hide/${props.flyer.id}`);
    approved.value = false;
};

const { $translator: translator } = useNuxtApp();

const remove = async () => {
    await dialogue.confirm(translator.translate('crud.removeConfirm'), 'danger');
    await dialogue.postWithAlertOnError(`/api/mutual-aid/remove/${props.flyer.id}`);
    isRemoved.value = true;
};

const reactions = computed(() => {
    return Object.fromEntries(
        MUTUAL_AID_CATEGORIES[props.flyer.category].reactions
            .map((r) => [r, props.flyer.reactions[r] || 0]),
    );
});

const pendingReaction = ref<string | null>(null);

const openReactionModal = (reaction: string) => {
    pendingReaction.value = reaction;
};

const submitReaction = async (comment: string) => {
    const reaction = pendingReaction.value!;
    pendingReaction.value = null;
    await dialogue.postWithAlertOnError(`/api/mutual-aid/react/${props.flyer.id}`, { reaction, comment });
};

const cancelReaction = () => {
    pendingReaction.value = null;
};
</script>

<template>
    <div v-if="!isRemoved" :class="['card', 'mb-3', approved ? '' : 'border-danger']">
        <div class="card-body">
            <h4 class="h6">
                <strong>{{ flyer.title }}</strong>
            </h4>
            <p class="small">
                {{ flyer.content }}
            </p>
            <p class="text-center">
                <a :href="flyer.link.toString()" target="_blank" rel="noopener" class="btn btn-primary">
                    <Icon v="external-link" />
                    {{ clearUrl(flyer.link.toString()) }}
                </a>
            </p>
        </div>
        <div class="card-footer small">
            <ul class="list-unstyled">
                <li class="mb-2">
                    <Icon v="info-circle" />
                    <T :params="{ submittedAt: $date($ulidTime(flyer.id)) }">mutualAid.flyer.basics</T>
                    <NuxtLink :to="`/@${flyer.user.username}`"><Avatar :user="flyer.user" dsize="2rem" /> @{{ flyer.user.username }}</NuxtLink>
                </li>
                <li v-for="(count, reaction) in reactions" :key="reaction" class="mb-2">
                    <span class="d-flex justify-content-between">
                        <!-- TODO show comments -->
                        <span :class="['pt-2', MUTUAL_AID_REACTIONS[reaction].isNegative && count! > 0 ? 'text-danger' : '']">
                            <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                            <T :params="{ count: `${count}` }">mutualAid.reactions.{{ reaction }}.display</T>
                            <!-- TODO allow numbers as params -->
                        </span>
                        <button
                            type="button"
                            :class="['btn', 'btn-sm', MUTUAL_AID_REACTIONS[reaction].isNegative ? 'btn-outline-danger' : 'btn-outline-primary']"
                            @click="openReactionModal(reaction)"
                        >
                            <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                            <T>mutualAid.reactions.{{ reaction }}.action</T>
                        </button>
                    </span>
                </li>
            </ul>
        </div>
        <div v-if="isModerator && !approved" class="card-footer text-end bg-danger-subtle">
            <button type="button" class="btn btn-sm btn-outline-success" @click="approve">
                <Icon v="check" />
                <T>crud.approve</T>
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" @click="remove">
                <Icon v="trash" />
                <T>crud.remove</T>
            </button>
        </div>
        <div v-else-if="isModerator && approved" class="card-footer text-end">
            <button type="button" class="btn btn-sm btn-outline-secondary" @click="hide">
                <Icon v="times" />
                <T>crud.hide</T>
            </button>
        </div>
    </div>
    <MutualAidReactionModal
        v-if="pendingReaction"
        :reaction="pendingReaction"
        :title="flyer.title"
        @confirm="submitReaction"
        @cancel="cancelReaction"
    />
</template>
