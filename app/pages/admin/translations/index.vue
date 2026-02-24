<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app';

import { deepListKeys, PermissionAreas } from '#shared/helpers.ts';
import useSimpleHead from '~~/app/composables/useSimpleHead.ts';

const { $translator: translator } = useNuxtApp();
useSimpleHead({
    title: `${translator.translate('admin.header')} • Current translations`,
}, translator);

const keys = deepListKeys(translator.translations);
</script>

<template>
    <Page wide>
        <NotFound v-if="!$isGranted(PermissionAreas.Translations)" />
        <div v-else>
            <p class="d-flex justify-content-between">
                <nuxt-link to="/admin">
                    <Icon v="user-cog" />
                    <T>admin.header</T>
                </nuxt-link>
                <span>
                    <nuxt-link to="/admin/translations/missing">
                        <Icon v="language" />
                        Missing translations
                    </nuxt-link>
                    <nuxt-link to="/admin/translations/awaiting">
                        <Icon v="language" />
                        Awaiting translations
                    </nuxt-link>
                </span>
            </p>
            <h2>
                <Icon v="language" />
                Current translations ({{ keys.length }})
            </h2>

            <section>
                <p>
                    This table lists all current translations for this locale.
                    In order to modify translations, enable translation mode with the button in bottom right corner.
                    Then you can propose translations both here as well as in context anywhere on the site.
                </p>
                <div class="table-responsive">
                    <table class="table table-bordered">
                        <thead>
                            <tr>
                                <th>key</th>
                                <th>base</th>
                                <th>translation</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="key of keys" :key>
                                <td>{{ key }}</td>
                                <td>
                                    <TranslationsRenderPreview
                                        :translation-key="key"
                                        :value="translator.get(key, true)"
                                    />
                                </td>
                                <td>
                                    <TranslationsRenderPreview
                                        :translation-key="key"
                                        :value="translator.get(key)"
                                        translatable
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    </Page>
</template>
