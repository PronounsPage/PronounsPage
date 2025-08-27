import { Locale } from './defs.ts';

export default [
    new Locale({
        code: { iso639_3: '_' },
        name: 'Base',
        nameEnglish: 'Base',
        url: 'https://pronouns.page',
        published: false,
        symbol: '_',
        family: 'germanic',
    }),
    new Locale({
        code: { iso639_3: 'de', wals: 'ger' },
        name: 'Deutsch',
        nameEnglish: 'German',
        url: 'https://pronomen.net',
        published: true,
        symbol: 'ß',
        family: 'germanic',
    }),
    new Locale({
        code: { iso639_3: 'es', wals: 'spa' },
        name: 'Español',
        nameEnglish: 'Spanish',
        url: 'https://pronombr.es',
        published: true,
        symbol: 'ñ',
        family: 'romance',
    }),
    new Locale({
        code: { iso639_3: 'eo' },
        name: 'Esperanto',
        nameEnglish: 'Esperanto',
        url: 'https://pronomejo.net',
        published: true,
        symbol: 'ĥ',
        family: 'constructed',
    }),
];
