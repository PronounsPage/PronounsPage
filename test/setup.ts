import * as matchers from 'jest-extended';
import { expect } from 'vitest';

import { toBeValidHTML, toBeValidPath, toMatchBaseTranslationSchema, toHaveValidMorphemes, toBeValidMessageFormat2Syntax } from './matchers.ts';

expect.extend(matchers);

expect.extend({
    toBeValidHTML,
    toBeValidPath,
    toMatchBaseTranslationSchema,
    toHaveValidMorphemes,
    toBeValidMessageFormat2Syntax,
});
