<template>
    <div class="small text-muted mb-2">
        <p class="mb-1 mt-1">
            <a href="#" @click.prevent="examples = !examples">
                <Icon v="info-circle"/>
                <T>profile.markdown</T>
            </a>
        </p>
        <table v-if="examples" class="table table-sm table-striped">
            <tbody>
                <tr v-for="example in $t('profile.markdownExamples')">
                    <th class="fw-normal">{{ example }}</th>
                    <td><Spelling :text="example" markdown/></td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script>
export default {
    data() {
        return {
            examples: false,
        }
    },
};
</script>
