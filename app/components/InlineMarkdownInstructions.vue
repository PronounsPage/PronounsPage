<script setup lang="ts">
defineProps<{
    links?: boolean;
}>();

const examples = ref(false);
</script>

<template>
    <div class="small text-muted mb-2">
        <p>
            <a href="#" @click.prevent="examples = !examples">
                <Icon v="info-circle" />
                <T>profile.markdown.features</T>
            </a>
        </p>
        <table v-if="examples" class="table table-sm table-striped">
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
    </div>
</template>
