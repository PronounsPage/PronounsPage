import type { MessagePart } from 'messageformat';
import { h, mergeProps } from 'vue';

import { Icon, NuxtLink } from '#components';
import { useSpellingStore } from '~/store/spelling.ts';

interface RenderOptions {
    list?: boolean;
    preview?: boolean;
}

export default () => {
    const { handleSpelling } = useSpellingStore();
    const { wrapperClass } = storeToRefs(useSpellingStore());

    return (parts: MessagePart<never>[], attrs: Record<string, unknown>, renderOptions: RenderOptions = {}) => {
        const stack: { name: string; options?: Record<string, unknown>; children: (VNode | string)[] }[] = [
            { name: 'root', children: [] },
        ];

        for (const part of parts) {
            if (part.type === 'string' && renderOptions.preview) {
                const variableAttrs = { class: ['text-bg-secondary', 'border-secondary'] };
                const vnode = h('code', variableAttrs, [handleSpelling(part.value)]);
                stack[stack.length - 1].children.push(vnode);
            } else if (part.type === 'text' || part.type === 'string') {
                stack[stack.length - 1].children.push(handleSpelling(part.value));
            } else if (part.type === 'number') {
                const content = part.parts.map((formatPart) => formatPart.value).join('');
                stack[stack.length - 1].children.push(content);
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
                        const vnode = nestingMarkups[last.name]?.(last.children, last.options ?? {}, renderOptions);
                        if (vnode) {
                            stack[stack.length - 1].children.push(vnode);
                        } else {
                            stack[stack.length - 1].children.push(...last.children);
                        }
                    }
                }
            }
        }

        const wrapperAttrs = mergeProps(attrs, { class: wrapperClass.value });
        const requiresWrapper = Object.keys(wrapperAttrs).length > 0;
        if (requiresWrapper) {
            return h(getWrapperType(stack[0].children, renderOptions), wrapperAttrs, stack[0].children);
        } else {
            return stack[0].children;
        }
    };
};

const getWrapperType = (children: (VNode | string)[], renderOptions: RenderOptions): string => {
    if (renderOptions.list) {
        return 'ul';
    }
    const hasBlockElement = children.some((child) => typeof child === 'object' && child.type === 'p');
    if (hasBlockElement) {
        return 'div';
    }
    return 'span';
};

const standaloneMarkups: Record<string, (options: Record<string, unknown>) => VNode> = {
    icon: (options) => h(Icon, { v: options.name as string }),
    break: () => h('br'),
};

const nestingMarkups: Record<string, (children: (VNode | string)[], options: Record<string, unknown>, renderOptions: RenderOptions) => VNode> = {
    link: (children, options) => h(NuxtLink, { to: options.to as string }, () => children),
    item: (children, options, renderOptions) => h(renderOptions.list ? 'li' : 'p', children),
    italics: (children) => h('em', children),
    bold: (children) => h('strong', children),
    code: (children) => h('code', children),
    underline: (children) => h('u', children),
    kbd: (children) => h('kbd', children),
    small: (children) => h('small', children),
};
