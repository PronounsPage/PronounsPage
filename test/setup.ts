import { expect } from 'vitest';
import type { SyncExpectationResult, MatcherState } from '@vitest/expect';
import * as matchers from 'jest-extended';

import { parseMessage, validate } from 'messageformat';

import { toBeValidHTML, toBeValidPath, toMatchBaseTranslationSchema, toHaveValidMorphemes } from './matchers'

expect.extend(matchers);

expect.extend({
    toBeValidHTML,
    toBeValidPath,
    toMatchBaseTranslationSchema,
    toHaveValidMorphemes,
    toBeValidMessageFormat2Syntax: (actual: string, key: string): SyncExpectationResult => {
        const typedThis = this as unknown as MatcherState;
        let error = undefined;
        try {
            const message = parseMessage(actual);
            validate(message);
        } catch (caughtError) {
            error = caughtError;
        }
        if (error === undefined) {
            return {
                message: () => `expected ${typedThis.utils.printReceived(actual)} in ${typedThis.utils.printReceived(key)} ` +
                    'to be invalid MessageFormat 2 syntax',
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${typedThis.utils.printReceived(actual)} in ${typedThis.utils.printReceived(key)} ` +
                    `to be valid MessageFormat 2 syntax: ${error}`,
                pass: false,
            };
        }
    }
});