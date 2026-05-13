import { describe, expect, test } from 'vitest';

import {
    escapeControlSymbols,
    unescapeControlSymbols,
    convertPronunciationStringToSsml,
    convertPronunciationStringToNarakeetFormat,
    escapePronunciationString,
    isGrantedForUser,
    PermissionAreas,
} from '#shared/helpers.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const controlSymbols = [
    {
        description: 'slashes',
        unescaped: 'w/o n/A',
        escaped: 'w`/o n`/A',
    },
    {
        description: 'ampersands',
        unescaped: 'me & you',
        escaped: 'me `& you',
    },
    {
        description: 'backticks',
        unescaped: '`code` in markdown',
        escaped: '``code`` in markdown',
    },
    {
        description: 'commas',
        unescaped: 'me, you',
        escaped: 'me`, you',
    },
    {
        description: 'pipes',
        unescaped: '0 | 1',
        escaped: '0 `| 1',
    },
];

const uriSymbols = [
    {
        description: 'questionmarks',
        unescaped: 'unsure?',
        escaped: 'unsure%3F',
    },
    {
        description: 'hashes',
        unescaped: '#pronouns',
        escaped: '%23pronouns',
    },
    {
        description: 'percents',
        unescaped: '80%',
        escaped: '80%25',
    },
];

describe('when escaping control symbols', () => {
    test('safely handles null', () => {
        expect(escapeControlSymbols(null)).toBeNull();
    });
    test.each(controlSymbols)('$description get escaped with `', ({ unescaped, escaped }) => {
        expect(escapeControlSymbols(unescaped)).toBe(escaped);
    });
    test.each(uriSymbols)('$description get uri-encoded', ({ unescaped, escaped }) => {
        expect(escapeControlSymbols(unescaped)).toBe(escaped);
    });
});

describe('when unescaping control symbols', () => {
    test('safely handles null', () => {
        expect(unescapeControlSymbols(null)).toBeNull();
    });
    test.each(controlSymbols)('$description get unescaped', ({ unescaped, escaped }) => {
        expect(unescapeControlSymbols(escaped)).toBe(unescaped);
    });
    test.each(uriSymbols)('$description get uri-decoded', ({ unescaped, escaped }) => {
        expect(unescapeControlSymbols(escaped)).toBe(unescaped);
    });
});

describe('when escaping pronunciation to SSML', () => {
    test.each([
        {
            description: 'slashes get escaped',
            text: 'w/o n/A',
            pronunciationString: String.raw`w\/o n\/A`,
        },
        {
            description: 'backslashes get escaped',
            text: String.raw`\n is the symbol for a newline, \t for a tab`,
            pronunciationString: String.raw`\\n is the symbol for a newline, \\t for a tab`,
        },
    ])('$description', ({ text, pronunciationString }) => {
        expect(escapePronunciationString(text)).toBe(pronunciationString);
    });
});

describe('when converting pronunciation', () => {
    test.each([
        {
            description: 'simple text is passed as-is',
            pronunciationString: 'text',
            ssml: '<speak>text</speak>',
        },
        {
            description: 'slashes describe IPA phonemes',
            pronunciationString: '/ðeɪ/',
            ssml: '<speak><phoneme alphabet="ipa" ph="ðeɪ"></phoneme></speak>',
        },
        {
            description: 'simple text and slashes can be combined',
            pronunciationString: '/ðeɪ/ are',
            ssml: '<speak><phoneme alphabet="ipa" ph="ðeɪ"></phoneme> are</speak>',
        },
        {
            description: 'slashes can be escaped at front',
            pronunciationString: String.raw`w\/o, n/A`,
            ssml: '<speak>w/o, n/A</speak>',
        },
        {
            description: 'slashes can be escaped at back',
            pronunciationString: String.raw`w/o, n\/A`,
            ssml: '<speak>w/o, n/A</speak>',
        },
        {
            description: 'provided HTML is escaped',
            pronunciationString: '<break time="1s"/>',
            ssml: '<speak>&lt;break time=&quot;1s&quot;/&gt;</speak>',
        },
    ])('$description', ({ pronunciationString, ssml }) => {
        expect(convertPronunciationStringToSsml(pronunciationString)).toBe(ssml);
    });
});

describe('when converting pronunciation to Narakeet format', () => {
    test.each([
        {
            description: 'simple text is passed as-is',
            pronunciationString: 'text',
            narakeet: 'text',
        },
        {
            description: 'slashes describe IPA phonemes',
            pronunciationString: '/ðeɪ/',
            narakeet: '[ðeɪ]{ipa}',
        },
        {
            description: 'simple text and slashes can be combined',
            pronunciationString: '/ðeɪ/ are',
            narakeet: '[ðeɪ]{ipa} are',
        },
        {
            description: 'slashes can be escaped at front',
            pronunciationString: String.raw`w\/o, n/A`,
            narakeet: 'w/o, n/A',
        },
        {
            description: 'slashes can be escaped at back',
            pronunciationString: String.raw`w/o, n\/A`,
            narakeet: 'w/o, n/A',
        },
        {
            description: 'provided HTML is escaped',
            pronunciationString: '<break time="1s"/>',
            narakeet: '&lt;break time=&quot;1s&quot;/&gt;',
        },
    ])('$description', ({ pronunciationString, narakeet }) => {
        expect(convertPronunciationStringToNarakeetFormat(pronunciationString)).toBe(narakeet);
    });
});

class GrantTest {
    constructor(
        public readonly givenRoles: string,
        public readonly requestedLocale: LocaleCode,
        public readonly requestedArea: PermissionAreas,
        public readonly granted: boolean,
    ) {}
}

describe('access control', () => {
    const SUPER_ADMIN = PermissionAreas.Superuser;
    const LOCALE_ADMIN = 'pl-*|fr-nouns';
    const SUPER_ADMIN_PLUS_RESTRICTED = '*|*-code';
    const SECTION_ADMIN = '*-terms';
    const EXTERNAL_CONTRIBUTOR = '*-external';
    const GUEST = '';

    test.each([
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.Superuser, true),
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.Panel, true),
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.Nouns, true),
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.Code, false), // restricted area
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.External, true),
        new GrantTest(SUPER_ADMIN, 'en', PermissionAreas.Null, true),

        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.Superuser, true),
        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.Panel, true),
        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.Nouns, true),
        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.Code, true),
        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.External, true),
        new GrantTest(SUPER_ADMIN_PLUS_RESTRICTED, 'en', PermissionAreas.Null, true),

        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.Superuser, false), // super-admin area
        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.Panel, false), // wrong locale
        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.Nouns, false),
        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.Code, false),
        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.External, false),
        new GrantTest(LOCALE_ADMIN, 'en', PermissionAreas.Null, false),
        new GrantTest(LOCALE_ADMIN, 'pl', PermissionAreas.Panel, true),
        new GrantTest(LOCALE_ADMIN, 'pl', PermissionAreas.Nouns, true),
        new GrantTest(LOCALE_ADMIN, 'pl', PermissionAreas.Code, false), // restricted area
        new GrantTest(LOCALE_ADMIN, 'pl', PermissionAreas.External, true),
        new GrantTest(LOCALE_ADMIN, 'pl', PermissionAreas.Null, true),
        new GrantTest(LOCALE_ADMIN, 'fr', PermissionAreas.Nouns, true),
        new GrantTest(LOCALE_ADMIN, 'fr', PermissionAreas.Inclusive, false), // wrong area
        new GrantTest(LOCALE_ADMIN, 'fr', PermissionAreas.Null, true),

        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.Superuser, false),
        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.Panel, true),
        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.Nouns, false),
        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.Terms, true),
        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.Code, false),
        new GrantTest(SECTION_ADMIN, 'en', PermissionAreas.External, false),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.Superuser, false),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.Panel, true),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.Nouns, false),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.Terms, true),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.Code, false),
        new GrantTest(SECTION_ADMIN, 'pl', PermissionAreas.External, false),

        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.Superuser, false),
        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.Panel, false),
        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.Nouns, false),
        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.Code, false),
        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.External, true),
        new GrantTest(EXTERNAL_CONTRIBUTOR, 'en', PermissionAreas.Null, false),

        new GrantTest(GUEST, 'en', PermissionAreas.Superuser, false),
        new GrantTest(GUEST, 'en', PermissionAreas.Panel, false),
        new GrantTest(GUEST, 'en', PermissionAreas.Nouns, false),
        new GrantTest(GUEST, 'en', PermissionAreas.Code, false),
        new GrantTest(GUEST, 'en', PermissionAreas.External, false),
        new GrantTest(GUEST, 'en', PermissionAreas.Null, false),
    ])(
        'user with roles $givenRoles requesting $requestedArea in $requestedLocale',
        ({ givenRoles, requestedLocale, requestedArea, granted }) => {
            expect(
                isGrantedForUser({ roles: givenRoles }, requestedLocale, requestedArea),
            ).toBe(granted);
        },
    );
});
