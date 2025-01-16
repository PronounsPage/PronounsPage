<script setup lang="ts">
const { $locales: locales, $t } = useNuxtApp();
const config = useConfig();
const route = useRoute();

const getSanitizedReturnPath = (): string => {
    const returnPath = route.query.return;

    if (!returnPath || typeof returnPath !== 'string' || returnPath.length > 128) {
        console.warn('Invalid return path:', returnPath);
        return '/';
    }

    // Validate the return path:
    // - must start with /
    // - must only match Unicode word characters, at-signs, hyphens, slashes, dots, colons, and underscores
    // - must not have any ".." segments

    const segments = returnPath.split('/').filter(Boolean);
    if (segments.some((segment) => !/^[\w\-/:.@]+$/u.test(segment) || segment === '..')) {
        return '/';
    }

    return `/${segments.join('/')}`;
};

const returnPath = getSanitizedReturnPath();

const options = (config.macrolanguage?.languages || []).map(({ code }) => ({
    key: code,
    text: locales[code]?.fullName || code,
    url: `${locales[code]?.url}${returnPath}`,
    domain: locales[code]?.url,
}));
</script>

<template>
    <div class="container">
        <div class="mb-4 d-none d-lg-block">
&nbsp;
        </div>
        <p class="mb-3 fs-5">
            {{ $t('macrolanguage.prompt') || 'Missing translation key: macrolanguage.prompt' }}
        </p>
        <div class="list-group">
            <a
                v-for="option in options"
                :key="option.key"
                :href="option.url"
                class="list-group-item list-group-item-action"
            >
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">{{ option.text }}</h5>
                </div>
                <p class="mb-1">{{ option.domain }}</p>
            </a>
        </div>
    </div>
</template>
