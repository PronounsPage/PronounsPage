<script setup lang="ts">
import { pronouns } from '~/src/data.ts';
import { addSlash } from '~/src/helpers.ts';

const runtimeConfig = useRuntimeConfig();
const config = useConfig();

const open = ref(false);
const multiple = ref(config.pronouns.multiple ? config.pronouns.multiple.examples[0].split('&') : []);

const link = computed((): string | null => {
    if (!multiple.value.length) {
        return null;
    }

    return addSlash(`${runtimeConfig.public.baseUrl + (config.pronouns.prefix || '')}/${multiple.value.join('&')}`);
});

const togglePronoun = (name: string): void => {
    const index = multiple.value.indexOf(name);
    if (index > -1) {
        multiple.value.splice(index, 1);
    } else {
        multiple.value.push(name);
    }
};
</script>

<template>
    <button v-if="!open" type="button" class="btn btn-outline-primary w-100" @click.prevent="open = true">
        <Icon v="sliders-h-square" />
        <T>pronouns.alt.button</T>
    </button>
    <div v-else class="card">
        <div class="card-header">
            <Icon v="sliders-h-square" />
            <T>pronouns.alt.button</T><T>quotation.colon</T>
        </div>
        <div class="card-body">
            <div class="card-title">
                <ul class="list-inline d-inline mb-0">
                    <template v-for="(pronoun, pronounName) in pronouns" :key="pronoun.canonicalName">
                        <li v-if="!pronoun.hidden" class="list-inline-item">
                            <button
                                type="button"
                                :class="['btn', multiple.includes(pronounName) ? 'btn-primary' : 'btn-outline-primary', 'btn-sm', 'my-1']"
                                @click="togglePronoun(pronounName)"
                            >
                                <Spelling :text="pronoun.name('')" />
                            </button>
                        </li>
                    </template>
                </ul>
            </div>
        </div>
        <div v-if="link" class="card-footer">
            <LinkInput :link="link" />
        </div>
    </div>
</template>
