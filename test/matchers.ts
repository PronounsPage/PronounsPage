import type { SyncExpectationResult } from '@vitest/expect';
import { parseMessage, validate } from 'messageformat';
import { expect } from 'vitest';

interface CustomMatchers<R> {
    toBeValidMessageFormat2Syntax(key: string): R;
}

declare module 'vitest' {
    interface Assertion<T> extends CustomMatchers<T> {}
}

expect.extend({
    toBeValidMessageFormat2Syntax(actual: string, key: string): SyncExpectationResult {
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
});
