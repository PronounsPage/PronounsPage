<script setup lang="ts">
import type { MutualAidNotice, MutualAidReactionCategory } from "#shared/mutualAid";
import { clearUrl } from "#shared/helpers";
import {formatDate} from "#shared/birthdate";

const REACTION_ICONS: Record<MutualAidReactionCategory, string> = {
    known: 'user-friends',
    gave: 'gift',
    filled: 'pencil',
    like: 'thumbs-up',
    suspicious: 'flag',
}

const props = defineProps<{
    notice: MutualAidNotice,
}>();
</script>

<template>
    <div class="card mb-3">
        <div class="card-body">
            <h4 class="h6">
                <strong>{{ notice.title }}</strong>
            </h4>
            <p class="small">{{ notice.content }}</p>
            <p class="text-center">
                <a :href="notice.link.toString()" target="_blank" rel="noopener" class="btn btn-primary">
                    <Icon v="external-link" />
                    {{ clearUrl(notice.link.toString()) }}
                </a>
            </p>
        </div>
        <div class="card-footer small">
            <ul class="list-unstyled">
                <li class="mb-2">
                    <Icon v="info-circle" />
                    Wrzucone {{ formatDate(notice.posted) }} przez <NuxtLink :to="`/@${notice.author}`">@{{ notice.author }}</NuxtLink>
                    <!-- TODO translation -->
                </li>
                <li class="mb-2" v-for="(count, category) in notice.reactions" :key="category">
                    <span class="d-flex justify-content-between">
                        <!-- TODO show comments -->
                        <span :class="['pt-2', category === 'suspicious' && count! > 0 ? 'text-danger' : '']">
                            <Icon :v="REACTION_ICONS[category]" />
                            <T :params="{count: count + ''}">mutualAid.reactions.{{ category }}.display</T>
                            <!-- TODO allow numbers as params -->
                        </span>
                        <button :class="['btn', 'btn-sm', category === 'suspicious' ? 'btn-outline-danger' : 'btn-outline-primary']">
                            <Icon :v="REACTION_ICONS[category]" />
                            <T>mutualAid.reactions.{{ category }}.action</T>
                        </button>
                    </span>
                </li>

            </ul>
        </div>
    </div>
</template>
