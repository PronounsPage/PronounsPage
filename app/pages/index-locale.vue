<script setup lang="ts">
import type { MarkdownPostData } from '#shared/types/blog.ts';

const config = useConfig();

definePageMeta({
    name: 'index',
    translatedPaths: (config) => {
        if (config.locale === '_') {
            return [];
        }
        return ['/'];
    },
});

interface Link {
    icon: string;
    header: string;
    name: string;
}

const mainLinks: Link[] = [];
if (config.pronouns.enabled) {
    mainLinks.push({
        icon: 'tags',
        header: 'pronouns.headerLong',
        name: 'pronouns',
    });
}
if (config.nouns.enabled) {
    mainLinks.push({
        icon: 'book',
        header: 'nouns.headerLong',
        name: 'nouns',
    });
}
if (config.user.enabled) {
    mainLinks.push({
        icon: 'id-card',
        header: 'profile.bannerButton',
        name: 'user',
    });
}

const { data: latestPosts } = useAsyncData('latest-posts', async () => {
    if (!config.blog?.enabled) {
        return [];
    }
    return (await $fetch<MarkdownPostData[]>('/api/blog', { query: { locale: config.locale } })).slice(0, 9);
}, {
    lazy: true,
});
const { data: featuredPosts } = useAsyncData('featured-posts', async () => {
    if (!config.blog?.enabled || !config.blog.shortcuts) {
        return [];
    }
    return $fetch<MarkdownPostData[]>('/api/blog', { query: { locale: config.locale, shortcuts: null } });
}, {
    lazy: true,
});
</script>

<template>
    <Page>
        <OAuthError />
        <AdPlaceholder :phkey="['header', null]" />

        <template #aside-right>
            <CalendarBanner compact link class="mb-3 d-none d-xxl-block" />
            <AdPlaceholder :phkey="['aside-right', null]" />
        </template>

        <section>
            <h2>
                <T>home.welcome</T>
            </h2>

            <p>
                <T>home.intro</T>
            </p>

            <div class="row">
                <div
                    v-for="{ icon, header, name } in mainLinks"
                    :key="header"
                    :class="[mainLinks.length > 3 ? 'col-6 col-lg-3' : 'col', 'my-4', 'text-center']"
                >
                    <nuxt-link :to="{ name }">
                        <p>
                            <Icon :v="icon" :size="2" class="d-inline-block d-lg-none" />
                            <Icon :v="icon" :size="3" class="d-none d-lg-inline-block" />
                        </p>
                        <p class="h5">
                            <Spelling :text="$t(header)" />
                        </p>
                    </nuxt-link>
                </div>
            </div>

            <CalendarBanner link class="d-xxl-none" />
        </section>

        <section>
            <h2>
                <T>home.why</T>
            </h2>

            <T>home.about</T>

            <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />

            <CardsBanner />
        </section>

        <Separator icon="fist-raised" />

        <Mission />

        <Loading v-if="config.blog?.enabled" :value="latestPosts">
            <template #header>
                <Separator icon="pen-nib" class="mb-5" />
                <h2 class="mb-3">
                    <Icon v="pen-nib" />
                    <T>links.blogLatest</T>
                </h2>
            </template>
            <BlogEntriesList :posts="latestPosts!" />
        </Loading>

        <AdPlaceholder :phkey="['content-1', 'content-mobile-1']" />

        <Separator icon="bookmark" />

        <section>
            <div class="row">
                <div class="col-12 col-md-6">
                    <LanguageVersions />
                </div>
                <div class="col-12 col-md-6">
                    <Socials />
                    <hr>
                    <section>
                        <Share />
                    </section>
                </div>
            </div>
        </section>

        <Loading v-if="config.blog?.enabled && config.blog.shortcuts" :value="featuredPosts">
            <template #header>
                <Separator icon="pen-nib" class="mb-5" />
            </template>
            <BlogEntriesList :posts="featuredPosts!" />
        </Loading>

        <Separator icon="heart" />
        <section>
            <Support />
            <Contribute />
        </section>
    </Page>
</template>
