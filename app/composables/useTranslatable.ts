import type { MaybeRefOrGetter } from '@vueuse/core';
import { MessageFormat } from 'messageformat';
import type { MessagePart } from 'messageformat';

import useDialogue from '~/composables/useDialogue.ts';
import { useMainStore } from '~/store/index.ts';

export default (
    translationKey: MaybeRefOrGetter<string>,
    params: MaybeRefOrGetter<Record<string, string | number>>,
    translatable: boolean,
    overwrittenValue?: MaybeRefOrGetter<string | string[] | undefined>,
) => {
    const { $translator: translator } = useNuxtApp();
    const store = useMainStore();

    const modified = computed(() => {
        return translatable && store.translationMode &&
            Object.hasOwn(store.translationChanges, toValue(translationKey));
    });

    const parts = ref<MessagePart<never>[]>([]);
    const error = ref<unknown | undefined>();

    const value = computed(() => {
        if (modified.value) {
            return store.translationChanges[toValue(translationKey)];
        }
        if (overwrittenValue !== undefined) {
            return toValue(overwrittenValue);
        }
        return translator.get(toValue(translationKey));
    });

    watchEffect(() => {
        if (!modified.value && overwrittenValue === undefined) {
            parts.value = translator.translateToParts(toValue(translationKey), toValue(params));
            error.value = undefined;
        } else {
            try {
                const messageFormat = new MessageFormat(undefined, translator.buildMessageFormatSource(value.value));
                parts.value = messageFormat.formatToParts(toValue(params));
                error.value = undefined;
            } catch (caughtError) {
                parts.value = [];
                error.value = caughtError;
            }
        }
    });

    const dialogue = useDialogue();
    const onClick = async (e: MouseEvent) => {
        if (!store.translationMode) {
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        dialogue.editor(
            toValue(translationKey),
            value.value ?? '',
        );
    };

    return {
        attrs: computed(() => {
            if (!translatable || !store.translationMode) {
                return {};
            }
            return { class: ['t-translation-mode', modified.value ? 't-modified' : ''], onClick };
        }),
        parts,
        error,
    };
};
