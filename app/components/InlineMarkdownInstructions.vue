<script setup lang="ts">
defineProps<{
    links?: boolean;
}>();

const isOpen = ref(false);
</script>

<template>
    <details class="small text-muted mb-2" @toggle="isOpen = $event.newState === 'open'">
        <summary>
            <span class="text-primary">
                <Icon v="markdown" set="b" />
                <T>profile.markdown.features</T>
            </span>
        </summary>
        <table v-if="isOpen" class="table table-sm table-striped">
            <tbody>
                <tr v-for="example in $tl('profile.markdown.examples')" :key="example">
                    <th class="fw-normal">
                        {{ example }}
                    </th>
                    <td><Spelling :text="example" markdown /></td>
                </tr>
                <template v-if="links">
                    <tr v-for="example in $tl('profile.markdown.examplesLinks')" :key="example">
                        <th class="fw-normal">
                            {{ example }}
                        </th>
                        <td><Spelling :text="example" markdown links /></td>
                    </tr>
                </template>
            </tbody>
        </table>
    </details>
</template>
