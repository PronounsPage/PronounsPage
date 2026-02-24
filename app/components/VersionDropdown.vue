<script setup lang="ts">
import useConfig from '../composables/useConfig.ts';

import { getUrlForLocale } from '~~/app/src/domain.ts';
import { useSpellingStore } from '~~/app/store/spelling.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

defineProps<{
    end?: boolean;
}>();

const config = useConfig();
const { spellingCode } = storeToRefs(useSpellingStore());

const spellings: Partial<Record<LocaleCode, Record<string, string>>> = {
    zh: { traditional: '繁體', simplified: '简体' },
    tok: { latin: 'sitelen Lasina', sitelen: 'sitelen\xa0pona' },
    hbs: { latin: 'latinica', cyrillic: 'ћирилица' },
};

const relatedLocales: Record<string, Partial<Record<LocaleCode, string>>> = {
    no: { nb: 'Bokmål', nn: 'Nynorsk' },
};

// duplicate the same object for each related locale, so that the switch shows up in all of them
const relatedLocalesLookup: Record<string, Partial<Record<LocaleCode, string>>> = {};
for (const [parentLocale, localesRelatedToParent] of Object.entries(relatedLocales)) {
    relatedLocalesLookup[parentLocale as LocaleCode] = localesRelatedToParent;
    for (const relatedLocale in localesRelatedToParent) {
        relatedLocalesLookup[relatedLocale as LocaleCode] = localesRelatedToParent;
    }
}

const effectiveSpellingCode = computed(() => {
    return spellingCode.value || (
        Object.hasOwn(spellings, config.locale)
            ? Object.keys(spellings[config.locale]!)[0]
            : null
    );
});
</script>

<template>
    <div class="pt-1">
        <div v-if="Object.hasOwn(spellings, config.locale)" class="btn-group m-2">
            <button
                v-for="(display, code) in spellings[config.locale]"
                :key="code"
                type="button"
                :class="['btn btn-sm', effectiveSpellingCode === code ? 'btn-secondary disabled' : 'btn-outline-secondary', code === 'sitelen' ? 'sitelen' : '']"
                :disabled="effectiveSpellingCode === code"
                @click="spellingCode = code"
            >
                {{ display }}
            </button>
        </div>
        <div v-if="Object.hasOwn(relatedLocalesLookup, config.locale)" class="btn-group m-2">
            <a
                v-for="(display, code) in relatedLocalesLookup[config.locale]"
                :key="code"
                :href="getUrlForLocale(code)"
                :class="['btn btn-sm', config.locale === code ? 'btn-secondary disabled' : 'btn-outline-secondary']"
            >
                {{ display }}
            </a>
        </div>
        <Dropdown
            v-if="Object.keys($locales).length > 1"
            btn-class="btn-outline-secondary btn-sm"
            class="d-inline-block"
            :end="end"
            menu-class="locale-dropdown shadow"
            :title="$t('links.languageVersions')"
        >
            <template #toggle>
                <Icon v="language" />
                {{ $locales[config.locale].name }}
                <small v-if="$locales[config.locale].extra" class="text-muted">
                    ({{ $locales[config.locale].extra }})
                </small>
            </template>

            <template #menu>
                <template v-for="(options, locale) in $locales">
                    <li v-if="locale !== config.locale" :key="locale" class="w-50">
                        <a :href="getUrlForLocale(locale)" class="dropdown-item">
                            <LocaleIcon :locale="options" />
                            {{ options.name }}
                            <small v-if="options.extra" class="text-muted">({{ options.extra }})</small>
                        </a>
                    </li>
                </template>
                <li class="dropdown-divider"></li>
                <li class="w-50">
                    <a :href="getUrlForLocale('_')" class="dropdown-item small">
                        <Logo class="mb-1" />
                        pronouns.page
                    </a>
                </li>
                <li class="w-50">
                    <LocaleLink locale="en" link="/new-version" class="dropdown-item small">
                        <Icon v="plus" />
                        <T>localise.shorter</T>
                    </LocaleLink>
                </li>
            </template>
        </Dropdown>
    </div>
</template>
