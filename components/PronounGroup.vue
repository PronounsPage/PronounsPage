<script setup lang="ts">
import type { PronounGroup, Pronoun } from '~/src/classes.ts';

const props = defineProps<{
    pronounGroup: { group: PronounGroup, groupPronouns: Record<string, Pronoun> | Pronoun[] };
}>();

const pronouns = computed(() => {
    if (Array.isArray(props.pronounGroup.groupPronouns)) {
        return props.pronounGroup.groupPronouns;
    }
    return Object.values(props.pronounGroup.groupPronouns);
});
</script>

<template>
    <section v-if="pronounGroup && pronounGroup.group.name">
        <ul class="list-group mt-4">
            <li class="list-group-item">
                <p class="h5">
                    <Spelling :text="pronounGroup.group.name" />
                </p>
                <div v-if="pronounGroup.group.description" class="small my-1">
                    <Icon v="info-circle" />
                    <em><LinkedText :text="pronounGroup.group.description" /></em>
                </div>
                <ul class="list-unstyled">
                    <SimplePronounList :pronouns="pronouns" />
                </ul>
            </li>
            <nuxt-link :to="{ name: 'pronouns' }" class="list-group-item list-group-item-action text-center">
                <Icon v="ellipsis-h-alt" />
            </nuxt-link>
        </ul>
    </section>
</template>
