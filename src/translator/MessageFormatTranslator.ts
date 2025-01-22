import { MessageFormat } from 'messageformat';

import { AbstractBaseTranslator } from './AbstractBaseTranslator.ts';

import type { Config } from '~/locale/config.ts';
import type { Translations } from '~/locale/translations.ts';

/**
 * A parsed MessageFormat translation for a single string.
 */
interface ParsedMessageFormat {
    raw: string;
    parsed: MessageFormat;
}

function isMessageFormat(value: unknown): value is ParsedMessageFormat {
    return (
        typeof value === 'object' &&
        value !== null &&
        'raw' in value &&
        'parsed' in value &&
        (value as ParsedMessageFormat).parsed instanceof MessageFormat
    );
}

/**
 * A translator for MessageFormat 2 translation strings, the Unicode CLDR
 * standard for string formatting in localized applications.
 */
export class MessageFormatTranslator extends AbstractBaseTranslator<ParsedMessageFormat> {
    #config: Config;

    constructor(translations: Translations, config: Config) {
        super(translations);
        this.#config = config;
    }

    protected compileValue(value: string): ParsedMessageFormat {
        return {
            raw: value,
            parsed: new MessageFormat(this.#config.locale, value),
        };
    }

    protected isCompiled(value: unknown): value is ParsedMessageFormat {
        return isMessageFormat(value);
    }

    protected formatSingleValue(
        compiled: ParsedMessageFormat,
        params: Record<string, string | number>,
    ): string {
        return compiled.parsed.format(params);
    }

    protected formatString(
        str: string,
        params: Record<string, string | number>,
    ): string {
        const parsed = new MessageFormat(this.#config.locale, str);
        return parsed.format(params);
    }

    protected extractRaw(compiled: ParsedMessageFormat): string {
        return compiled.raw;
    }
}
