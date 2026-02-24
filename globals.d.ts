import type {
    BuiltinMatchers as BunMatchers,
    BuiltinAsymmetricMatchers as BunAsymmetricMatchers,
    Expect as BunExpect,
} from 'bun:test';

import 'vitest';
import type {
    AsymmetricMatchersContaining as VitestAsymmetricMatchersContaining,
    Assertion as VitestAssertion,
    ExpectStatic as VitestExpectStatic,
} from 'vitest';

import type { Pronoun } from '#shared/classes.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';
import 'bun';

interface MyCustomMatchers<R> {
    toMatchBaseTranslationSchema(): R;
    toBeValidPath(
        router: Router,
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string,
    ): R;
    toBeValidMessageFormat2Syntax(key: string): R;
    toBeValidHTML(): Promise<R>;
    toHaveValidMorphemes(morphemes: string[]): R;
    toHaveArrayContaining(sample: unknown[]): R;
}

declare module 'vitest' {
    interface Assertion<T> extends MyCustomMatchers<T>, VitestAssertion<T> { }
    interface AsymmetricMatchersContaining<T> extends MyCustomMatchers<T>, VitestAsymmetricMatchersContaining<T> { }
    interface ExpectStatic extends MyCustomMatchers, VitestExpectStatic {
        arrayContaining<T>(sample: readonly T[]): import('@vitest/expect').AsymmetricMatcher<T[]>;
    }
}

declare module 'bun:test' {
    interface Matchers<T> extends MyCustomMatchers<T>, BunMatchers<T> { }
    interface AsymmetricMatchers<T> extends MyCustomMatchers<T>, BunAsymmetricMatchers<T> { }
    interface Expect extends MyCustomMatchers, BunExpect {}
}
