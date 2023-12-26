import { expect, test } from '@jest/globals';

import { loadSumlFromBase } from '../server/loader.js';
import { deepGet } from '../src/helpers.js';
import expectedTranslations from '../locale/expectedTranslations.js';
import locales from '../locale/locales.js';

const baseTranslations = loadSumlFromBase('locale/_base/translations');
const typeFlexibleKeys = new Set(['home.generator.alt']);

function specificTypeOf(value) {
    if (typeof(value) === 'object') {
        if (value === null) {
            return null;
        } else if (Array.isArray(value)) {
            return 'array';
        } else {
            return 'object';
        }
    } else {
        return typeof(value);
    }
}

function toMatchBaseTranslationsSchema(actual) {
    const messages = recursivelyValidateSchema(actual, baseTranslations);
    if (messages.length > 0) {
        return {
            message: () =>
            `expected translations to match schema of base translations\n\n${messages.join('\n')}`,
            pass: false,
        }
    } else {
        return {
            message: () =>
            'expected translations to mismatch schema of base translations',
            pass: true,
        }
    }
}

function recursivelyValidateSchema(actual, base, parentKey = '') {
    const messages = [];
    for (const [property, value] of Object.entries(actual)) {
        const key = parentKey ? `${parentKey}.${property}` : property;
        if (base[property] === undefined || base[property] === null) {
            continue;
        }
        if (value !== null && !typeFlexibleKeys.has(key) && specificTypeOf(value) !== specificTypeOf(base[property])) {
            messages.push(`${key} has type ${specificTypeOf(value)}, expected ${specificTypeOf(base[property])}`);
        }
        if (specificTypeOf(value) === 'object') {
            messages.push(...recursivelyValidateSchema(value, base[property], key));
        }
    }
    return messages;
}

test.each(locales)('translations of $code match schema of base translations', ({ code }) => {
    const translations = loadSumlFromBase(`locale/${code}/translations`);
    expect(translations).toMatchBaseTranslationSchema();
});

test('expected translations are defined in base translations', () => {
    const undefinedTranslations = expectedTranslations.filter(key => deepGet(baseTranslations, key) === undefined);
    expect(undefinedTranslations).toEqual([]);
});

expect.extend({ toMatchBaseTranslationSchema: toMatchBaseTranslationsSchema });
