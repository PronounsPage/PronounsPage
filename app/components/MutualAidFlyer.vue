<script setup lang="ts">
import { clearUrl, PermissionAreas } from '#shared/helpers.ts';
import { MUTUAL_AID_CATEGORIES, MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';
import type { MutualAidFlyer, MutualAidReactionCategory } from '#shared/mutualAid.ts';

const props = defineProps<{
    flyer: MutualAidFlyer;
    myReactions?: MutualAidReactionCategory[];
    compact?: boolean;
}>();

const { $isGranted, $translator: translator } = useNuxtApp();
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

const remove = async () => {
    await dialogue.confirm(translator.translate('crud.removeConfirm'), 'danger');
    await dialogue.postWithAlertOnError(`/api/mutual-aid/remove/${props.flyer.id}`);
    isRemoved.value = true;
};

const reactionCounts = ref<Partial<Record<MutualAidReactionCategory, number>>>(
    Object.fromEntries(
        MUTUAL_AID_CATEGORIES[props.flyer.category].reactions
            .map((r) => [r, props.flyer.reactions[r] || 0]),
    ),
);

const userReacted = reactive(new Set<MutualAidReactionCategory>());

watch(() => props.myReactions, (reactions) => {
    userReacted.clear();
    for (const r of reactions ?? []) {
        userReacted.add(r);
    }
}, { immediate: true });

const pendingReaction = ref<string | null>(null);

const openReactionModal = (reaction: string) => {
    pendingReaction.value = reaction;
};

const submitReaction = async (comment: string) => {
    const reaction = pendingReaction.value! as MutualAidReactionCategory;
    pendingReaction.value = null;
    await dialogue.postWithAlertOnError(`/api/mutual-aid/react/${props.flyer.id}`, { reaction, comment });
    userReacted.add(reaction);
    reactionCounts.value[reaction] = (reactionCounts.value[reaction] ?? 0) + 1;
};

const cancelReaction = () => {
    pendingReaction.value = null;
};

const removeReaction = async (reaction: MutualAidReactionCategory) => {
    await dialogue.confirm(translator.translate('mutualAid.reactions.undoConfirm'), 'danger');
    await $fetch(`/api/mutual-aid/react/${props.flyer.id}/${reaction}`, { method: 'DELETE' });
    userReacted.delete(reaction);
    reactionCounts.value[reaction] = Math.max(0, (reactionCounts.value[reaction] ?? 1) - 1);
};

const handleReactionClick = (reaction: string) => {
    if (userReacted.has(reaction as MutualAidReactionCategory)) {
        removeReaction(reaction as MutualAidReactionCategory);
    } else {
        openReactionModal(reaction);
    }
};

const detailsReaction = ref<string | null>(null);

const clearUrlExtended = (url: string): string => {
    return clearUrl(url).replace(new RegExp('/forms/.+/([^/]+)/viewform'), (_, m) => `/${m.substring(0, 6)}…`);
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
                    {{ clearUrlExtended(flyer.link.toString()) }}
                </a>
            </p>
        </div>
        <template v-if="!compact">
            <div class="card-footer small">
                <ul class="list-unstyled">
                    <li class="mb-2">
                        <Icon v="info-circle" />
                        <T :params="{ submittedAt: $date($ulidTime(flyer.id)) }">mutualAid.flyer.basics</T>
                        <NuxtLink :to="`/@${flyer.user.username}`"><Avatar :user="flyer.user" dsize="2rem" /> @{{ flyer.user.username }}</NuxtLink>
                    </li>
                    <li v-for="(count, reaction) in reactionCounts" :key="reaction" class="mb-2">
                        <span class="d-flex justify-content-between">
                            <a
                                href="#"
                                :class="[
                                    'pt-2 text-decoration-none',
                                    MUTUAL_AID_REACTIONS[reaction].isNegative && count! > 0 ? 'text-danger' : '',
                                    count === 0 ? 'cursor-default' : '',
                                ]"
                                @click.prevent="count! > 0 && (detailsReaction = reaction)"
                            >
                                <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                                <T :params="{ count: `${count}` }">mutualAid.reactions.{{ reaction }}.display</T>
                                <!-- TODO allow numbers as params -->
                            </a>
                            <button
                                type="button"
                                :class="[
                                    'btn',
                                    'btn-sm',
                                    userReacted.has(reaction)
                                        ? (MUTUAL_AID_REACTIONS[reaction].isNegative ? 'btn-danger' : 'btn-primary')
                                        : (MUTUAL_AID_REACTIONS[reaction].isNegative ? 'btn-outline-danger' : 'btn-outline-primary'),
                                ]"
                                @click="handleReactionClick(reaction)"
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
        </template>
    </div>
    <MutualAidReactionModal
        v-if="pendingReaction"
        :reaction="pendingReaction"
        :title="flyer.title"
        @confirm="submitReaction"
        @cancel="cancelReaction"
    />
    <MutualAidReactionDetailsModal
        v-if="detailsReaction"
        :flyer-id="flyer.id"
        :reaction="detailsReaction"
        :title="flyer.title"
        @close="detailsReaction = null"
    />
</template>
