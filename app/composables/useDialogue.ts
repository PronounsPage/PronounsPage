/* eslint-disable @typescript-eslint/ban-ts-comment */

import { useNuxtApp } from 'nuxt/app';
import type { FetchOptions } from 'ofetch';
import { getCurrentInstance, h, render } from 'vue';

import type { Color, ModalSize } from '#shared/bootstrap.ts';
import { random } from '#shared/helpers.ts';
// @ts-ignore For some reason Vue types are not picking up the correct type here --- IGNORE ---
import DialogueBox from '~~/app/components/DialogueBox.vue';
// @ts-ignore For some reason Vue types are not picking up the correct type here --- IGNORE ---
import type { DialogueMessage } from '~~/app/components/DialogueBox.vue';
// @ts-ignore For some reason Vue types are not picking up the correct type here --- IGNORE ---
import TranslationsDialogue from '~~/app/components/translations/TranslationsDialogue.vue';

export default (to: string = 'body') => {
    const { $translator: translator } = useNuxtApp();

    const self = getCurrentInstance()!;

    const show = (
        choice: boolean,
        message: string | DialogueMessage,
        colour: Color,
        size: ModalSize,
    ): Promise<void> => {
        return new Promise((resolve, reject) => {
            if (typeof message === 'string') {
                message = { message };
            }

            const vnode = h(DialogueBox, {
                choice,
                icon: message.icon || (choice ? 'map-marker-question' : undefined),
                header: message.header,
                message: message.message || (choice ? translator.translate('confirm.header') : undefined),
                margin: message.margin ?? true,
                colour,
                size: message.size ?? size,
                onConfirm: () => {
                    hide();
                    resolve();
                },
                onCancel: () => {
                    hide();
                    reject();
                },
            });
            vnode.key = random();
            vnode.appContext = self.appContext;
            render(vnode, document.querySelector(to)!);
        });
    };

    const hide = () => {
        render(null, document.querySelector(to)!);
    };

    const alert = (
        message: string | DialogueMessage,
        color: Color = 'primary',
    ): Promise<void> => {
        return show(false, message, color, undefined);
    };

    const confirm = (
        message: string | DialogueMessage = '',
        colour: Color = 'primary',
    ): Promise<void> => {
        return show(true, message, colour, undefined);
    };

    const editor = (
        translationKey: string,
        value: string | string[],
    ) => {
        const vnode = h(TranslationsDialogue, {
            translationKey,
            value,
            onClose: () => hide(),
        });
        vnode.key = random();
        vnode.appContext = self.appContext;
        render(vnode, document.querySelector(to)!);
    };

    const alertRaw = (
        message: string | DialogueMessage,
        color: Color = 'primary',
    ): Promise<void> => {
        return show(false, `<pre class="text-start"><code>${message}</code></pre>`, color, 'lg');
    };

    const postWithAlertOnError = async <T = unknown>(
        url: string,
        data: BodyInit | Record<string, unknown> | null | undefined = undefined,
        options: Omit<FetchOptions, 'method' | 'data' | 'timeout'> = {},
        timeout = 30000,
    ): Promise<T> => {
        return $fetch<T>(url, {
            method: 'POST',
            body: data,
            timeout,
            ...options,
        })
            .catch(async (error) => {
                let errorMessage = translator.translate('error.generic');
                if (typeof error.data?.message === 'string') {
                    errorMessage = error.data.message;
                }
                if (typeof error.data?.error === 'string') {
                    errorMessage = translator.translate(error.data?.error);
                    // in case no translatable key was provided
                    if (errorMessage === undefined) {
                        errorMessage = error.data?.error;
                    }
                }
                await alert(errorMessage, 'danger');
                throw new Error(error.data?.error
                    ? `POST to ${url} failed with error code: ${error.data?.error}`
                    : `POST to ${url} failed with unknown error: ${JSON.stringify(error)}`);
            });
    };

    return {
        alert,
        confirm,
        editor,
        alertRaw,
        postWithAlertOnError,
    };
};
