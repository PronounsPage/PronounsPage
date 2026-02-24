import { MessageFormat } from 'messageformat';
import type { MessagePart } from 'messageformat';
import type { MaybeRefOrGetter } from 'vue';

import useDialogue from '~~/app/composables/useDialogue.ts';
import { useMainStore } from '~~/app/store/index.ts';

export default (
    translationKey: MaybeRefOrGetter<string>,
    params: MaybeRefOrGetter<Record<string, string | number>>,
    translatable: MaybeRefOrGetter<boolean>,
    previewValue?: MaybeRefOrGetter<string | string[] | undefined>,
) => {
    const { $translator: translator } = useNuxtApp();
    const store = useMainStore();

    const modified = computed(() => {
        return toValue(translatable) && store.translationMode &&
            Object.hasOwn(store.translationChanges, toValue(translationKey));
    });

    const parts = ref<MessagePart<never>[]>([]);

    const value = computed(() => {
        if (modified.value) {
            return store.translationChanges[toValue(translationKey)];
        }
        if (toValue(previewValue) !== undefined) {
            return toValue(previewValue);
        }
        return translator.get(toValue(translationKey));
    });

    watchEffect(() => {
        if (!modified.value && toValue(previewValue) === undefined) {
            parts.value = translator.translateToParts(toValue(translationKey), toValue(params));
        } else {
            try {
                const messageFormat = new MessageFormat(undefined, translator.buildMessageFormatSource(value.value));
                parts.value = messageFormat.formatToParts(toValue(params));
            } catch (caughtError) {
                parts.value = [];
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
            if (!toValue(translatable) || !store.translationMode) {
                return {};
            }
            return { class: ['t-translation-mode', modified.value ? 't-modified' : ''], onClick };
        }),
        parts,
    };
};
