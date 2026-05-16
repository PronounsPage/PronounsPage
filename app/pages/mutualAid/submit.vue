<script setup lang="ts">
import { DateTime } from 'luxon';
import { useFetch, useNuxtApp, useRoute } from 'nuxt/app';

import { MUTUAL_AID_CATEGORIES } from '#shared/mutualAid.ts';
import type { V3Profile } from '#shared/profile.ts';
import type { V3User } from '#shared/user.ts';
import useConfig from '~/composables/useConfig.ts';
import useDialogue from '~/composables/useDialogue.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';
import { useMainStore } from '~/store/index.ts';

definePageMeta({
    name: 'mutualAid-submit',
    translatedPaths: (config) => translatedPathByConfigModule(config.mutualAid, 'submit-:category'),
});

const route = useRoute();
const category = route.params.category as string;

if (!Object.hasOwn(MUTUAL_AID_CATEGORIES, category)) {
    throw createError({ status: 404, statusText: 'Not Found' });
}

const config = useConfig();
const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: `${translator.translate('mutualAid.submit.action')} • ${translator.translate('mutualAid.header')}}`,
}, translator);

const { user, token } = storeToRefs(useMainStore());

const { data: profileData } = user.value
    ? await useFetch<V3User>(`/api/public/v3/profile/get/${encodeURIComponent(user.value.username)}`, {
            params: { props: '' },
            headers: { authorization: `Bearer ${token.value}` },
        })
    : { data: ref<V3User | null>(null) };

const hasProfile = computed(() => profileData.value?.profiles?.some((p: V3Profile) => p.locale === config.locale) ?? false);

const today = DateTime.now().startOf('day');
const minExpiresAt = today.plus({ weeks: 1 }).toISODate()!;
const maxExpiresAt = today.plus({ months: 3 }).toISODate()!;

const form = ref({
    title: '',
    content: '',
    link: '',
    expiresAt: maxExpiresAt,
});
const submitting = ref(false);
const submitted = ref(false);

const dialogue = useDialogue();

const submit = async () => {
    submitting.value = true;
    try {
        await dialogue.postWithAlertOnError('/api/mutual-aid/submit', {
            category,
            ...form.value,
        });
        submitted.value = true;
    } finally {
        submitting.value = false;
    }
};
</script>

<template>
    <Page v-if="config.mutualAid?.enabled">
        <CommunityNav />

        <h2>
            <Icon v="hand-holding-heart" />
            <T>mutualAid.header</T><T>quotation.colon</T>
            <small class="fw-bold"><T>mutualAid.submit.action</T></small>
        </h2>

        <div class="alert alert-info my-5">
            <h3>
                <Icon :v="MUTUAL_AID_CATEGORIES[category].icon" />
                <T>mutualAid.{{ category }}.header</T>
            </h3>
            <p>
                <T>mutualAid.{{ category }}.description</T>
            </p>
        </div>

        <MustLogin v-if="!user" />

        <div v-else-if="!hasProfile" class="alert alert-warning">
            <Icon v="exclamation-triangle" />
            <T>mutualAid.submit.noProfile</T>
        </div>

        <div v-else-if="submitted" class="alert alert-success text-center">
            <Icon v="check-circle" />
            <T>mutualAid.submit.submitted</T>
        </div>

        <form v-else @submit.prevent="submit">
            <div class="form-group">
                <label class="mb-2"><T>mutualAid.submit.title</T><T>quotation.colon</T></label>
                <input v-model="form.title" class="form-control" required maxlength="256">
            </div>

            <div class="form-group">
                <label><T>mutualAid.submit.content</T><T>quotation.colon</T></label>
                <p class="small text-muted">
                    <T>mutualAid.submit.contentHelper</T>
                </p>
                <textarea
                    v-model="form.content"
                    class="form-control"
                    rows="8"
                    required
                    maxlength="500"
                    @input="form.content = (($event.target as HTMLTextAreaElement).value).replace(/[\r\n]+/g, ' ')"
                ></textarea>
                <div class="text-end small" :class="form.content.length >= 500 ? 'text-danger' : 'text-muted'">
                    {{ form.content.length }}/500
                </div>
            </div>

            <div class="form-group">
                <label class="mb-2"><T>mutualAid.submit.link</T><T>quotation.colon</T></label>
                <input v-model="form.link" type="url" class="form-control" required maxlength="512">
            </div>

            <div class="form-group">
                <label><T>mutualAid.submit.expiresAt</T><T>quotation.colon</T></label>
                <p class="small text-muted">
                    <T>mutualAid.submit.expiresAtHelper</T>
                </p>
                <input
                    v-model="form.expiresAt"
                    type="date"
                    class="form-control"
                    required
                    :min="minExpiresAt"
                    :max="maxExpiresAt"
                >
            </div>

            <button type="submit" class="btn btn-primary w-100 mt-2" :disabled="submitting">
                <Icon v-if="submitting" v="circle-notch fa-spin" />
                <template v-else>
                    <Icon v="plus-circle" />
                    <T>mutualAid.submit.action</T>
                </template>
            </button>

            <p class="small text-muted mt-1">
                <T>mutualAid.submit.moderation</T>
                <!-- TODO translation -->
            </p>
        </form>
    </Page>
</template>
