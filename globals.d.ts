import type CustomMatchers from 'jest-extended';
import 'vitest';
import type {
    AsymmetricMatchersContaining as VitestAsymmetricMatchersContaining,
    Assertion as VitestAssertion,
    ExpectStatic as VitestExpectStatic
} from 'vitest';
import type { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';
import type { Translations } from '~~/locale/translations.ts';
import type { Pronoun } from '#shared/classes.ts';
import 'bun';

interface MyCustomMatchers <R> {
    toMatchBaseTranslationSchema(): R;
    toBeValidPath(
        paths: RegExp[],
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string
    ): R;
    toBeValidMessageFormat2Syntax(key: string): R;
    toBeValidHTML(): Promise<R>;
    toHaveValidMorphemes( morphemes: string[]): R;
}

declare module 'vitest' {
    interface Assertion<T> extends CustomMatchers<T>, MyCustomMatchers<T>, VitestAssertion<T> { }
    interface AsymmetricMatchersContaining<T> extends CustomMatchers<T>, MyCustomMatchers<T>, VitestAsymmetricMatchersContaining<T> { }
    interface ExpectStatic extends CustomMatchers, MyCustomMatchers, VitestExpectStatic {
        arrayContaining<T>(sample: readonly T[]): import('@vitest/expect').AsymmetricMatcher<T[]>;
    }
}