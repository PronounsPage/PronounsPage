<template>
    <Page>
        <table class="table table-striped">
            <tbody>
            <tr v-for="icon in icons">
                <td class="text-end">
                    {{ icon.name }}
                    <Icon :v="icon.name"
                          size="2"
                          :set="icon.styles.includes('solid') ? 's' : 'b'"
                          class="m-2"
                    />
                </td>
                <td>
                    <LucideIcon :v="icon.name"
                                class="m-2"
                    />
                    {{ icon.name }}
                </td>
            </tr>
            </tbody>
        </table>
    </Page>
</template>

<script lang="ts">
import Vue from 'vue';
import { head } from '../src/helpers.ts';
import icons from '../src/icons.js';

export default Vue.extend({
    data() {
        return {
            icons,
        }
    },
    head() {
        return head({
            title: 'Icon migration (FontAwesome to Lucide)',
        }, this.$translator);
    },
});
</script>
