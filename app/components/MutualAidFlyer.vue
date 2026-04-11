<script setup lang="ts">
import { clearUrl, PermissionAreas } from '#shared/helpers.ts';
import { MUTUAL_AID_CATEGORIES, MUTUAL_AID_REACTIONS } from '#shared/mutualAid.ts';
import type { MutualAidFlyer } from '#shared/mutualAid.ts';

const props = defineProps<{
    flyer: MutualAidFlyer;
}>();

const { $isGranted } = useNuxtApp();
const isModerator = $isGranted(PermissionAreas.Community);

const reactions = computed(() => {
    return Object.fromEntries(
        MUTUAL_AID_CATEGORIES[props.flyer.category].reactions
            .map((r) => [r, props.flyer.reactions[r] || 0]),
    );
});
</script>

<template>
    <div v-if="flyer.approved || isModerator" :class="['card', 'mb-3', flyer.approved ? '' : 'border-danger']">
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
                    Wrzucone {{ $date($ulidTime(flyer.id)) }}
                    przez
                    <NuxtLink :to="`/@${flyer.user.username}`"><Avatar :user="flyer.user" dsize="2rem" /> @{{ flyer.user.username }}</NuxtLink>
                    <!-- TODO translation -->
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
                        >
                            <Icon :v="MUTUAL_AID_REACTIONS[reaction].icon" />
                            <T>mutualAid.reactions.{{ reaction }}.action</T>
                        </button>
                    </span>
                </li>
            </ul>
        </div>
        <div v-if="!flyer.approved && isModerator" class="card-footer bg-danger text-white d-flex gap-2 justify-content-end">
            <button type="button" class="btn btn-sm btn-light">
                <Icon v="check" />
                <T>crud.approve</T>
            </button>
            <button type="button" class="btn btn-sm btn-outline-light">
                <Icon v="trash" />
                <T>crud.remove</T>
            </button>
        </div>
        <div v-else-if="flyer.approved && isModerator" class="card-footer d-flex gap-2 justify-content-end">
            <button type="button" class="btn btn-sm btn-outline-secondary">
                <Icon v="times" />
                <T>crud.hide</T>
            </button>
        </div>
    </div>
</template>
