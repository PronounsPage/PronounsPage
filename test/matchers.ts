import type { CustomMatcher } from 'bun:test';

import type { AsyncExpectationResult, SyncExpectationResult, MatcherState } from '@vitest/expect';
import { HtmlValidate } from 'html-validate/node';
import type { Result } from 'html-validate/node';
import { parseMessage, validate } from 'messageformat';
import type { Router } from 'vue-router';

import { buildPronoun } from '#shared/buildPronoun.ts';
import type { Pronoun } from '#shared/classes.ts';
import { Example } from '#shared/language/examples.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';
import type { Translations } from '~~/locale/translations.ts';
import { loadSuml } from '~~/server/loader.ts';

const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');
const typeFlexibleKeys = new Set(['home.generator.alt']);

const validator = new HtmlValidate({
    extends: [
        'html-validate:recommended',
    ],
    rules: {
        'attr-case': 'off',
        'element-required-attributes': 'off',
        'no-deprecated-attr': 'off',
        'no-inline-style': 'off',
        'prefer-tbody': 'off',
        'wcag/h30': 'off',
        'wcag/h63': 'off',
        // these originate from the current markdown parser
        'valid-id': 'off',
        'no-trailing-whitespace': 'off',
    },
});

function specificTypeOf(value: unknown): string | null {
    if (typeof value === 'object') {
        if (value === null) {
            return null;
        } else if (Array.isArray(value)) {
            return 'array';
        } else {
            return 'object';
        }
    } else {
        return typeof value;
    }
}

function recursivelyValidateSchema(actual: Translations, base: Translations, parentKey: string = ''): string[] {
    const messages = [];
    for (const [property, value] of Object.entries(actual)) {
        const key = parentKey ? `${parentKey}.${property}` : property;
        const baseValue = base[property];
        if (baseValue === undefined || baseValue === null || value === null) {
            continue;
        }
        if (!typeFlexibleKeys.has(key) && specificTypeOf(value) !== specificTypeOf(baseValue)) {
            messages.push(`${key} has type ${specificTypeOf(value)}, expected ${specificTypeOf(baseValue)}`);
        }
        if (typeof value === 'object' && !Array.isArray(value) && typeof baseValue === 'object' && !Array.isArray(baseValue)) {
            messages.push(...recursivelyValidateSchema(value, baseValue, key));
        }
    }
    return messages;
}

export const vitestMatchers = {
    async toBeValidHTML(actual: string): AsyncExpectationResult {
        const validatorReport = await validator.validateString(actual);
        const results: Result[] = validatorReport.results;
        const messages = results
            .flatMap((result) => result.messages)
            .map((message) => `${message.ruleId} at ${message.line}:${message.column} (${message.selector})\n\t${message.message}`);

        if (messages.length > 0) {
            return {
                message: () => `expected to be valid HTML\n\n${messages.join('\n')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected to be invalid HTML',
                pass: true,
            };
        }
    },
    toMatchBaseTranslationSchema(actual: Translations): SyncExpectationResult {
        const messages = recursivelyValidateSchema(actual, baseTranslations);
        if (messages.length > 0) {
            return {
                message: () => `expected translations to match schema of base translations\n\n${messages.join('\n')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected translations to mismatch schema of base translations',
                pass: true,
            };
        }
    },
    toBeValidPath(
        this: MatcherState,
        actual: string,
        router: Router,
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string,
    ): SyncExpectationResult {
        const location = router.resolve(actual);
        const pass = location.name !== 'path' || buildPronoun(pronouns, actual.substring(1), config, translator) !== null;
        if (pass) {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                    'to not be a known internal link',
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                    'to be a known internal link',
                pass: false,
            };
        }
    },
    toHaveValidMorphemes(actual: string, morphemes: string[]): SyncExpectationResult {
        const containedMorphemes = Example.parse(actual).parts
            .filter((part) => typeof part !== 'string' && part.type === 'morpheme')
            .map((part) => part.morpheme);
        const unknownMorphemes = containedMorphemes.filter((morpheme) => !morphemes.includes(morpheme));
        if (unknownMorphemes.length > 0) {
            return {
                message: () => `expected example '${actual}' to have valid morphemes,` +
                    ` but these are unknown:\n${unknownMorphemes.join(', ')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected example to have invalid morphemes',
                pass: true,
            };
        }
    },
    toBeValidMessageFormat2Syntax(
        this: MatcherState,
        actual: string,
        key: string,
    ): SyncExpectationResult {
        let error = undefined;
        try {
            const message = parseMessage(actual);
            validate(message);
        } catch (caughtError) {
            error = caughtError;
        }
        if (error === undefined) {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                    'to be invalid MessageFormat 2 syntax',
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                    `to be valid MessageFormat 2 syntax: ${error}`,
                pass: false,
            };
        }
    },
    toHaveArrayContaining<T>(
        this: MatcherState,
        actual: readonly T[],
        sample: readonly T[],
    ): SyncExpectationResult {
        const missingElements = sample.filter((element) => !actual.includes(element));
        if (missingElements.length > 0) {
            return {
                message: () => `expected array to contain ${this.utils.printExpected(sample)}, but these elements were missing:\n` +
                    `${this.utils.printReceived(missingElements)}`,
                pass: false,
            };
        } else {
            return {
                message: () => `expected array to not contain ${this.utils.printExpected(sample)}`,
                pass: true,
            };
        }
    },
};

export const bunMatchers = {
    toBeValidHTML: async function (actual: string) {
        const validatorReport = await validator.validateString(actual);
        const results: Result[] = validatorReport.results;
        const messages = results
            .flatMap((result) => result.messages)
            .map((message) => `${message.ruleId} at ${message.line}:${message.column} (${message.selector})\n\t${message.message}`);

        if (messages.length > 0) {
            return {
                message: () => `expected to be valid HTML\n\n${messages.join('\n')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected to be invalid HTML',
                pass: true,
            };
        }
    } as CustomMatcher<string, []>,
    toMatchBaseTranslationSchema: function (actual: Translations) {
        const messages = recursivelyValidateSchema(actual, baseTranslations);
        if (messages.length > 0) {
            return {
                message: () => `expected translations to match schema of base translations\n\n${messages.join('\n')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected translations to mismatch schema of base translations',
                pass: true,
            };
        }
    } as CustomMatcher<Translations, []>,
    toBeValidPath: function (
        actual: string,
        router: Router,
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string,
    ) {
        const location = router.resolve(actual);
        const pass = location.name !== 'path' || buildPronoun(pronouns, actual.substring(1), config, translator) !== null;
        if (pass) {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                    'to not be a known internal link',
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} inside ${this.utils.printReceived(key)} ` +
                    'to be a known internal link',
                pass: false,
            };
        }
    } as CustomMatcher<string, [Router, Config, Translator, Record<string, Pronoun>, string]>,
    toHaveValidMorphemes: function (actual: string, morphemes: string[]) {
        const containedMorphemes = Example.parse(actual).parts
            .filter((part) => typeof part !== 'string' && part.type === 'morpheme')
            .map((part) => part.morpheme);
        const unknownMorphemes = containedMorphemes.filter((morpheme) => !morphemes.includes(morpheme));
        if (unknownMorphemes.length > 0) {
            return {
                message: () => `expected example '${actual}' to have valid morphemes,` +
                    ` but these are unknown:\n${unknownMorphemes.join(', ')}`,
                pass: false,
            };
        } else {
            return {
                message: () => 'expected example to have invalid morphemes',
                pass: true,
            };
        }
    } as CustomMatcher<string, [string[]]>,
    toBeValidMessageFormat2Syntax: function (
        actual: string,
        key: string,
    ) {
        let error = undefined;
        try {
            const message = parseMessage(actual);
            validate(message);
        } catch (caughtError) {
            error = caughtError;
        }
        if (error === undefined) {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                    'to be invalid MessageFormat 2 syntax',
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${this.utils.printReceived(actual)} in ${this.utils.printReceived(key)} ` +
                    `to be valid MessageFormat 2 syntax: ${error}`,
                pass: false,
            };
        }
    } as CustomMatcher<string, [string]>,
    toHaveArrayContaining: function (
        actual: unknown[],
        sample: unknown[],
    ) {
        const missingElements = sample.filter((element) => !actual.includes(element));
        if (missingElements.length > 0) {
            return {
                message: () => `expected array to contain ${this.utils.printExpected(sample)}, but these elements were missing:\n` +
                    `${this.utils.printReceived(missingElements)}`,
                pass: false,
            };
        } else {
            return {
                message: () => `expected array to not contain ${this.utils.printExpected(sample)}`,
                pass: true,
            };
        }
    } as CustomMatcher<unknown[], [unknown[]]>,
};
