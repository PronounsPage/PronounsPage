<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';

import { useNuxtApp } from '#app';
import { sessionCookieSetting } from '#shared/cookieSettings.ts';
import { useMainStore } from '~~/app/store/index.ts';

const props = defineProps<{
    translationKey: string;
    value: string | string[];
}>();

const emit = defineEmits<{
    close: [];
}>();

const { $translator: translator } = useNuxtApp();

const translationsCookie = useCookie('translations', sessionCookieSetting);

const store = useMainStore();

const baseValue = computed(() => {
    return translator.get(props.translationKey, true);
});

const editedValue = ref(props.value);

const dialogue = useTemplateRef('dialogue');

onMounted(() => {
    dialogue.value?.showModal();
});

const save = () => {
    store.translate({ translator, key: props.translationKey, newValue: editedValue.value });
    translationsCookie.value = store.translationChanges;
    close();
};

const close = () => {
    dialogue.value?.close();
    emit('close');
};

const onMousedown = (event: MouseEvent) => {
    const rect = dialogue.value?.getBoundingClientRect();
    if (rect && (
        event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)
    ) {
        close();
    }
};

onKeyStroke('Enter', (event) => {
    if (event.target instanceof HTMLElement && event.target.tagName.toLowerCase() === 'textarea' && !event.ctrlKey) {
        return;
    }
    save();
});
</script>

<template>
    <dialog ref="dialogue" class="container m-auto rounded border p-0 bg-light" @mousedown="onMousedown">
        <p class="h5 p-3">
            <Icon v="language" />
            {{ $t('translationMode.translate', { key: translationKey }) }}
        </p>
        <div class="border-top p-3">
            <p class="h6">
                <Icon v="file" />
                {{ $t('translationMode.base') }}
            </p>
            <div v-if="Array.isArray(baseValue)" class="d-flex flex-column gap-1">
                <textarea
                    v-for="(item, index) of baseValue"
                    :key="index"
                    :value="item"
                    disabled
                    class="form-control"
                ></textarea>
            </div>
            <textarea v-else :value="baseValue" disabled class="form-control"></textarea>
        </div>
        <div class="border-top p-3">
            <p class="h6">
                <Icon v="pen" />
                {{ $t('translationMode.translation') }}
            </p>
            <ListInput v-if="Array.isArray(editedValue)" v-slot="s" v-model="editedValue">
                <textarea
                    v-model="s.val"
                    class="form-control"
                    @keyup="s.update(s.val)"
                    @update="s.update(s.val)"
                ></textarea>
            </ListInput>
            <textarea v-else v-model="editedValue" class="form-control mb-3"></textarea>
        </div>
        <div class="border-top p-3">
            <p class="h6">
                <Icon v="eye" />
                {{ $t('translationMode.preview') }}
            </p>
            <TranslationsRenderPreview :translation-key :value="editedValue" />
        </div>
        <div class="d-flex gap-1 justify-content-end border-top p-3">
            <button type="button" class="btn btn-outline-dark" @click="close()">
                {{ $t('confirm.dismiss') }}
            </button>
            <button type="button" :class="`btn btn-info`" @click="save()">
                {{ $t('confirm.save') }}
            </button>
        </div>
    </dialog>
</template>
