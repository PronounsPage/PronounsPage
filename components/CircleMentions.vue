<template>
    <Loading :value="circleMentions">
        <p class="small text-muted">
            <T>profile.circles.yourMentions.description</T>
        </p>
        <table class="table table-striped table-bordered">
            <tr v-if="!circleMentions || Object.keys(circleMentions).length === 0">
                <td class="text-center">
                    <T>table.empty</T>
                </td>
            </tr>
            <template v-else>
                <template v-for="(profiles, username) in circleMentions">
                    <tr v-if="username !== 'null'">
                        <th>
                            <LocaleLink :link="`/@${username}`" locale="_">
                                @{{ username }}
                            </LocaleLink>
                        </th>
                        <td>
                            <ul>
                                <template v-for="(relationship, locale) in profiles">
                                    <li v-if="locale && $locales[locale]">
                                        <LocaleLink :link="`/@${username}`" :locale="locale">
                                            {{ $locales[locale].name }}
                                        </LocaleLink><T>quotation.colon</T>
                                        {{ relationship }}
                                    </li>
                                </template>
                            </ul>
                        </td>
                        <td style="max-width: 4rem">
                            <button class="btn btn-link btn-sm text-danger" @click="removeSelf(username)">
                                <Icon v="trash" />
                                <T>profile.circles.removeSelf.action</T>
                            </button>
                        </td>
                    </tr>
                </template>
            </template>
        </table>
    </Loading>
</template>

<script>
import { useFetch } from 'nuxt/app';

import useDialogue from '../composables/useDialogue.ts';

export default {
    setup() {
        const { data: circleMentions } = useFetch('/api/profile/my-circle-mentions', { lazy: true });
        return {
            circleMentions,
            dialogue: useDialogue(),
        };
    },
    methods: {
        async removeSelf(username) {
            await this.dialogue.confirm(this.$t('profile.circles.removeSelf.confirm', { username }), 'warning');
            await this.dialogue.postWithAlertOnError(`/api/profile/remove-self-circle/${encodeURIComponent(username)}`);
            window.location.reload();
        },
    },
};
</script>
