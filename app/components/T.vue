<script setup lang="ts">
import type { MessagePart } from 'messageformat';
import { mergeProps, h } from 'vue';
import type { VNode } from 'vue';

import { NuxtLink } from '#components';
import { sessionCookieSetting } from '#shared/cookieSettings.ts';
import Icon from '~/components/Icon.vue';
import useDialogue from '~/composables/useDialogue.ts';
import { useMainStore } from '~/store/index.ts';

const props = defineProps<{
    params?: Record<string, string | number>;
    list?: boolean;
}>();

const { $translator: translator } = useNuxtApp();

const translationsCookie = useCookie('translations', sessionCookieSetting);

const store = useMainStore();

const slots = defineSlots<{
    default(): VNode[];
}>();

const key = computed(() => {
    return (slots.default()[0].children as string || '').trim();
});
const modified = computed(() => {
    return store.translationMode && Object.hasOwn(store.translationChanges, key.value);
});
const parts = computed(() => {
    return modified.value
        ? translator.buildMessageFormat(store.translationChanges[key.value]).formatToParts(props.params ?? {})
        : translator.translateToParts(key.value, props.params ?? {});
});
const classes = computed(() => {
    return [store.translationMode ? 't-translation-mode' : '', modified.value ? 't-modified' : ''];
});

const dialogue = useDialogue();
const onClick = async (e: MouseEvent) => {
    if (!store.translationMode) {
        return;
    }

    e.preventDefault();
    e.stopPropagation();

    const base = translator.get(key.value, true);

    const newValue = await dialogue.editor(
        modified.value
            ? store.translationChanges[key.value]
            : translator.get(key.value),
        {
            icon: 'language',
            header: key.value,
            message: base
                ? `<div class="small alert alert-info">${
                    Array.isArray(base)
                        ? `<ul>${base.map((el) => `<li>${el}</el>`)}</ul>`
                        : base
                }</div>`
                : undefined,
            margin: false,
        },
        'info',
    );

    if (newValue !== undefined) {
        store.translate({ translator, key: key.value, newValue });
        translationsCookie.value = store.translationChanges;
    }
};

const attrs = useAttrs();

const requiresWrapper = computed(() => {
    return props.list || Object.keys(attrs).length > 0 || store.translationMode;
});

const getWrapperType = (children: (VNode | string)[]): string => {
    if (props.list) {
        return 'ul';
    }
    const hasBlockElement = children.some((child) => typeof child === 'object' && child.type === 'p');
    if (hasBlockElement) {
        return 'div';
    }
    return 'span';
};

const renderMessageParts = (parts: MessagePart<never>[]) => {
    const stack: { name: string; options?: Record<string, unknown>; children: (VNode | string)[] }[] = [
        { name: 'root', children: [] },
    ];

    for (const part of parts) {
        if (part.type === 'text' || part.type === 'string') {
            stack[stack.length - 1].children.push(part.value);
        } else if (part.type === 'markup') {
            if (part.kind === 'standalone') {
                const vnode = standaloneMarkups[part.name]?.(part.options ?? {});
                if (vnode) {
                    stack[stack.length - 1].children.push(vnode);
                }
            } else if (part.kind === 'open') {
                stack.push({ name: part.name, children: [], options: part.options });
            } else if (part.kind === 'close') {
                const last = stack.pop();
                if (last) {
                    const vnode = nestingMarkups[last.name]?.(last.children, last.options ?? {});
                    if (vnode) {
                        stack[stack.length - 1].children.push(vnode);
                    } else {
                        stack[stack.length - 1].children.push(...last.children);
                    }
                }
            }
        }
    }

    if (requiresWrapper.value) {
        return h(
            getWrapperType(stack[0].children),
            mergeProps(attrs, { class: classes.value, onClick }),
            stack[0].children,
        );
    } else {
        return stack[0].children;
    }
};

const standaloneMarkups: Record<string, (options: Record<string, unknown>) => VNode> = {
    icon: (options) => h(Icon, { v: options.name as string }),
    break: () => h('br'),
};

const nestingMarkups: Record<string, (children: (VNode | string)[], options: Record<string, unknown>) => VNode> = {
    link: (children, options) => h(NuxtLink, { to: options.to as string }, () => children),
    item: (children) => h(props.list ? 'li' : 'p', children),
    italics: (children) => h('em', children),
    bold: (children) => h('strong', children),
    underline: (children) => h('u', children),
    code: (children) => h('code', children),
    kbd: (children) => h('kbd', children),
};

const render = () => renderMessageParts(parts.value);
</script>

<template>
    <render />
</template>

<style lang="scss">
@import "~/assets/variables";

.t-translation-mode {
    border: 1px solid rgba($primary, 50%);
    cursor: alias;
    &:hover {
        border: 1px solid $primary;
    }
}

.t-modified {
    background-color: rgba($primary, 30%);
}
</style>
