import type {
    BuiltinMatchers as BunMatchers,
    BuiltinAsymmetricMatchers as BunAsymmetricMatchers,
    Expect as BunExpect,
    ExpectExtendedMatchers as BunExpectExtendedMatchers,
} from 'bun:test';

import 'vitest';
import type {
    AsymmetricMatchersContaining as VitestAsymmetricMatchersContaining,
    Assertion as VitestAssertion,
} from 'vitest';
import type { Router } from 'vue-router';

import type { Pronoun } from '#shared/classes.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { Config } from '~~/locale/config.ts';

import 'bun';

interface CustomVitest<R> {
    toBeValidHTML(): Promise<R>;
    toMatchBaseTranslationSchema(): R;
    toBeValidPath(
        router: Router,
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string,
    ): R;
    toHaveValidMorphemes(morphemes: string[]): R;
    toBeValidMessageFormat2Syntax(key: string): R;
    toHaveArrayContaining(sample: unknown[]): R;
}

interface CustomBun {
    toBeValidHTML(): void;
    toMatchBaseTranslationSchema(): void;
    toBeValidPath(
        router: Router,
        config: Config,
        translator: Translator,
        pronouns: Record<string, Pronoun>,
        key: string,
    ): void;
    toHaveValidMorphemes(morphemes: string[]): void;
    toBeValidMessageFormat2Syntax(key: string): void;
    toHaveArrayContaining<T>(sample: T[]): void;
}

declare module 'vitest' {
    interface Assertion<T> extends CustomVitest<T>, VitestAssertion<T> { }
    interface AsymmetricMatchersContaining<T> extends CustomVitest<T>, VitestAsymmetricMatchersContaining<T> { }
}

declare module 'bun:test' {
    interface Matchers extends CustomBun, BunMatchers {}
    interface AsymmetricMatchers extends CustomBun, BunAsymmetricMatchers { }
    interface Expect extends CustomBun, BunExpect {}
    interface ExpectExtendedMatchers extends BunExpectExtendedMatchers, CustomBun { }
}
