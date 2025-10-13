import { MessageFormat } from 'messageformat';

import { deepGet } from '#shared/helpers.ts';
import { listMissingTranslations } from '#shared/translations/missingTranslations.ts';
import type { Config } from '~~/locale/config.ts';
import type { Translations } from '~~/locale/translations.ts';

export class Translator {
    translations: Translations;
    baseTranslations: Translations;
    config: Config;
    messageFormats: Map<string, MessageFormat>;

    constructor(translations: Translations, baseTranslations: Translations, config: Config) {
        this.translations = translations;
        this.baseTranslations = baseTranslations;
        this.config = config;
        this.messageFormats = new Map();
    }

    translate(
        key: string,
        params: Record<string, string | number> = {},
    ): string {
        return this.getMessageFormat(key).format(params);
    }

    translateList(key: string, params: Record<string, string | number> = {}): string[] {
        const parts = this.getMessageFormat(key).formatToParts(params);
        const list = [];
        for (const part of parts) {
            if (part.type === 'text' || part.type === 'string') {
                if (list.length === 0) {
                    list.push('');
                }
                list[list.length - 1] += part.value;
            } else if (part.type === 'markup' && part.kind === 'open' && part.name === 'paragraph') {
                list.push('');
            }
        }
        return list;
    }

    translateToParts(key: string, params: Record<string, string | number> = {}) {
        return this.getMessageFormat(key).formatToParts(params);
    }

    getMessageFormat(key: string): MessageFormat {
        if (this.messageFormats.has(key)) {
            return this.messageFormats.get(key)!;
        }
        let messageFormat;
        try {
            messageFormat = new MessageFormat(undefined, this.buildMessageFormatSource(this.get(key)));
        } catch (error) {
            console.error(key, error);
            messageFormat = new MessageFormat(undefined, '');
        }
        this.messageFormats.set(key, messageFormat);
        return messageFormat;
    }

    // TODO DRY
    formatValue(
        value: string | string[],
        params: Record<string, string | number> = {},
    ): string {
        return this.getMessageFormatForValue(value).format(params);
    }

    // TODO DRY
    getMessageFormatForValue(value: string | string[]): MessageFormat {
        let messageFormat;
        try {
            messageFormat = new MessageFormat(undefined, this.buildMessageFormatSource(value));
        } catch (error) {
            console.error(value, error);
            messageFormat = new MessageFormat(undefined, '');
        }
        return messageFormat;
    }

    buildMessageFormatSource(value: string | string[] | undefined): string {
        if (Array.isArray(value)) {
            return value.map((item) => `{#item}${item}{/item}`).join('');
        }
        return value ?? '';
    }

    get<T = string>(
        key: string,
        base: boolean = false,
        useFallback: boolean = true,
    ): NoInfer<T> {
        const translations = base ? this.baseTranslations : this.translations;
        const value = deepGet(translations, key);
        if (value === undefined) {
            if (!base && useFallback) {
                return this.get(key, true) as T;
            }
        }
        return value as T;
    }

    keys(key: string): string[] {
        return Object.keys(this.get(key));
    }

    has(key: string): boolean {
        return this.get(key, false, false) !== undefined;
    }

    hasFallback(key: string): boolean {
        return this.get(key, true, false) !== undefined;
    }

    listMissingTranslations(): string[] {
        return listMissingTranslations(this.translations, this.baseTranslations, this.config);
    }
}
