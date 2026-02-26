<script setup lang="ts">
import { useNuxtApp, useRoute } from 'nuxt/app';

import { loadParseEnrichMarkdown } from '#shared/mdc.ts';
import useConfig from '~/composables/useConfig.ts';
import useSimpleHead from '~/composables/useSimpleHead.ts';

definePageMeta({
    translatedPaths: (config) => {
        if (!config.links.enabled || !config.links.blog) {
            return [];
        }
        const shortcuts = Object.entries(config.blog?.shortcuts ?? {})
            .filter(([_shortcut, slug]) => !(config.blog?.keepFullPath ?? []).includes(slug))
            .map(([shortcut, slug]) => {
                const shortcutRoute = { paths: [`/${encodeURIComponent(shortcut)}`], meta: { slug } };
                return [`blogEntryShortcut:${shortcut}`, shortcutRoute] as const;
            });
        return {
            blogEntry: { paths: [`/${encodeURIComponent(config.links.blogRoute)}/:slug`] },
            ...Object.fromEntries(shortcuts),
        };
    },
});

const { $translator: translator } = useNuxtApp();
const config = useConfig();

const route = useRoute();
const slug = (route.params.slug ?? route.meta.slug) as string;

const { data: ast } = useAsyncData(`blog/${slug}`, async () => {
    return loadParseEnrichMarkdown(`~~/locale/${config.locale}/blog/${slug}.md`);
});

const title = computed(() => ast.value?.data.title ?? null);
const description = computed(() => ast.value?.data.subscription ?? null);
const banner = computed(() => ast.value?.data.heroImg?.src ?? null);

useSimpleHead({ title, description, banner }, translator);
</script>

<template>
    <Page>
        <Loading :value="ast">
            <NotFound v-if="!ast" />
            <div v-else>
                <p v-if="!config.links.split">
                    <nuxt-link v-if="config.links.blog" :to="{ name: 'blog' }">
                        <Icon v="pen-nib" />
                        <T>links.blog</T>
                    </nuxt-link>
                </p>

                <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

                <div class="blog-post">
                    <MDCRenderer :body="ast.body" :data="{ ...ast.data, toc: ast.toc }" />
                </div>

                <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

                <div class="d-print-none">
                    <Separator icon="heart" />
                    <BlogReactionSection :slug="slug" />
                    <section>
                        <Share :title="ast?.data.title ?? undefined" />
                    </section>
                    <Support />
                </div>
            </div>
        </Loading>
    </Page>
</template>
