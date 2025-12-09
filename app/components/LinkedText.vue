<script setup lang="ts">
import { h, mergeProps } from 'vue';
import type { VNode } from 'vue';

import useConfig from '../composables/useConfig.ts';

import Icon from './Icon.vue';

import { NuxtLink } from '#components';
import { escapeHtml } from '#shared/helpers.ts';
import { useSpellingStore } from '~/store/spelling.ts';

const props = defineProps<{
    text: string | undefined;
    noicons?: boolean;
    escape?: boolean;
}>();

const config = useConfig();
const { handleSpelling } = useSpellingStore();
const { wrapperClass } = storeToRefs(useSpellingStore());

const attrs = useAttrs();

const render = () => {
    let text = props.text ?? '';
    if (props.escape) {
        text = escapeHtml(text);
    }
    if (!text) {
        return h('span', attrs);
    }

    let isLink = false;
    let isIcon = false;
    let isEscape = false;
    let buffer = '';
    let linkBuffer = '';
    const children: VNode[] = [];
    const buildLink = (): VNode => {
        if (isIcon) {
            return h(Icon, { v: buffer });
        }

        const attrsWithContent = mergeProps(attrs, { innerHTML: handleSpelling(buffer), class: wrapperClass.value });

        if (!isLink) {
            return h('span', attrsWithContent);
        }

        linkBuffer = linkBuffer.replace(/≡/g, '='); // meh workaround, i know…

        if (linkBuffer === '') {
            linkBuffer = `#${buffer}`;
        }

        if (linkBuffer.startsWith('https://') ||
            linkBuffer.startsWith('http://') ||
            linkBuffer.startsWith('mailto:') ||
            linkBuffer.endsWith('.pdf')
        ) {
            return h(
                'a',
                { ...attrsWithContent, href: linkBuffer, target: '_blank', rel: 'noopener' },
            );
        }

        if (linkBuffer.indexOf('#') === 0) {
            return h('a', { ...attrsWithContent, href: linkBuffer });
        }

        const to = encodeURI(linkBuffer) || `/${config.nouns.route}#${handleSpelling(buffer)}`;
        return h(NuxtLink, { ...attrsWithContent, to });
    };
    const addChild = (): void => {
        if (!buffer) {
            return;
        }
        children.push(buildLink());
        buffer = '';
        linkBuffer = '';
    };
    for (const c of text) {
        if (c === '{') {
            addChild();
            isLink = true;
            continue;
        } else if (c === '}') {
            addChild();
            isLink = false;
            continue;
        } else if (isLink && c === '=') {
            if (linkBuffer) {
                linkBuffer += '=';
            }
            linkBuffer += buffer;
            buffer = '';
            continue;
        } else if (c === '[' && !props.noicons) {
            addChild();
            if (isEscape) {
                isEscape = false;
            } else {
                isIcon = true;
                continue;
            }
        } else if (c === ']' && !props.noicons) {
            addChild();
            if (isIcon) {
                isIcon = false;
                continue;
            }
        } else if (c === '\\') {
            isEscape = true;
            continue;
        } else if (isEscape) {
            buffer += '\\';
            isEscape = false;
        }
        buffer += c;
    }
    addChild();

    return children;
};
</script>

<template>
    <render />
</template>
