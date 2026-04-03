interface LocaleData<C extends string> {
    code: C;
    walsCode: string | null;
    name: string;
    nameEnglish: string;
    url: string;
    published: boolean;
    symbol: string;
    family: string;
    extra?: string | null;
}

const parseLocaleData = <C extends string>(
    data: LocaleData<C>,
): LocaleDescription<C> => {
    return new LocaleDescription(
        data.code,
        data.walsCode,
        data.name,
        data.nameEnglish,
        data.url,
        data.published,
        data.symbol,
        data.family,
        data.extra ?? null,
    );
};

const localeData = [
    {
        code: '_',
        walsCode: null,
        name: 'Base',
        nameEnglish: 'Base',
        url: 'https://pronouns.page',
        published: false,
        symbol: '_',
        family: 'germanic',
    },
    {
        code: 'de',
        walsCode: 'ger',
        name: 'Deutsch',
        nameEnglish: 'German',
        url: 'https://pronomen.net',
        published: true,
        symbol: 'ß',
        family: 'germanic',
    },
    {
        code: 'es',
        walsCode: 'spa',
        name: 'Español',
        nameEnglish: 'Spanish',
        url: 'https://pronombr.es',
        published: true,
        symbol: 'ñ',
        family: 'romance',
    },
    {
        code: 'eo',
        walsCode: null,
        name: 'Esperanto',
        nameEnglish: 'Esperanto',
        url: 'https://pronomejo.net',
        published: true,
        symbol: 'ĥ',
        family: 'constructed',
    },
    {
        code: 'en',
        walsCode: 'eng',
        name: 'English',
        nameEnglish: 'English',
        url: 'https://en.pronouns.page',
        published: true,
        symbol: 'þ',
        family: 'germanic',
    },
    {
        code: 'et',
        walsCode: 'est',
        name: 'Eesti keel',
        nameEnglish: 'Estoanian',
        url: 'https://et.pronouns.page',
        published: true,
        symbol: 'õ',
        family: 'finnish',
    },
    {
        code: 'fo',
        walsCode: 'far',
        name: 'Føroyskt',
        nameEnglish: 'Faroese',
        url: 'https://fornovn.fo',
        published: true,
        symbol: 'ð',
        family: 'germanic',
    },
    {
        code: 'fr',
        walsCode: 'fre',
        name: 'Français',
        nameEnglish: 'French',
        url: 'https://pronoms.fr',
        published: true,
        symbol: 'ç',
        family: 'romance',
    },
    {
        code: 'ga',
        walsCode: 'gle',
        name: 'Gaeilge',
        nameEnglish: 'Irish',
        url: 'https://ga.pronouns.page',
        published: false,
        symbol: 'á',
        family: 'celtic',
    },
    {
        code: 'gl',
        walsCode: 'glc',
        name: 'Galego',
        nameEnglish: 'Galician',
        url: 'https://gl.pronouns.page',
        published: false,
        symbol: 'ñ',
        family: 'romance',
    },
    {
        code: 'he',
        walsCode: 'heb',
        name: 'עברית',
        nameEnglish: 'Hebrew',
        url: 'https://he.pronouns.page',
        published: false,
        symbol: 'ע',
        family: 'semitic',
    },
    {
        code: 'hu',
        walsCode: 'hun',
        name: 'Magyar',
        nameEnglish: 'Hungarian',
        url: 'https://hu.pronouns.page',
        published: false,
        symbol: 'ő',
        family: 'uralic',
    },
    {
        code: 'it',
        walsCode: 'ita',
        name: 'Italiano',
        nameEnglish: 'Italian',
        url: 'https://pronom.it',
        published: true,
        symbol: 'à',
        family: 'romance',
    },
    {
        code: 'lad',
        walsCode: 'lno',
        name: 'Ladino',
        nameEnglish: 'Ladin',
        url: 'https://lad.pronouns.page',
        published: true,
        symbol: 'ny',
        family: 'romance',
        extra: 'Djudezmo',
    },
    {
        code: 'hbs',
        walsCode: 'hbs',
        name: 'Naški',
        nameEnglish: 'BCMS',
        url: 'https://hbs.pronouns.page',
        published: false,
        symbol: 'ć',
        family: 'slavic',
        extra: 'BCMS',
    },
    {
        code: 'nl',
        walsCode: 'dut',
        name: 'Nederlands',
        nameEnglish: 'Dutch',
        url: 'https://nl.pronouns.page',
        published: true,
        symbol: 'ĳ',
        family: 'germanic',
    },
    {
        code: 'nb',
        walsCode: 'nor',
        name: 'Norsk',
        nameEnglish: 'Norwegian',
        url: 'https://nb.pronouns.page',
        published: true,
        symbol: 'æ',
        family: 'germanic',
        extra: 'Bokmål',
    },
    {
        code: 'nn',
        walsCode: 'nor',
        name: 'Norsk',
        nameEnglish: 'Norwegian',
        url: 'https://nn.pronouns.page',
        published: true,
        symbol: 'æ',
        family: 'germanic',
        extra: 'Nynorsk',
    },
    {
        code: 'pl',
        walsCode: 'pol',
        name: 'Polski',
        nameEnglish: 'Polish',
        url: 'https://zaimki.pl',
        published: true,
        symbol: 'ą',
        family: 'slavic',
    },
    {
        code: 'pt',
        walsCode: 'por',
        name: 'Português',
        nameEnglish: 'Portuguese',
        url: 'https://pt.pronouns.page',
        published: true,
        symbol: 'ã',
        family: 'romance',
    },
    {
        code: 'ro',
        walsCode: 'rom',
        name: 'Română',
        nameEnglish: 'Romanian',
        url: 'https://ro.pronouns.page',
        published: true,
        symbol: 'ă',
        family: 'romance',
    },
    {
        code: 'sv',
        walsCode: 'swe',
        name: 'Svenska',
        nameEnglish: 'Swedish',
        url: 'https://sv.pronouns.page',
        published: true,
        symbol: 'å',
        family: 'germanic',
    },
    {
        code: 'tr',
        walsCode: 'tur',
        name: 'Türkçe',
        nameEnglish: 'Turkish',
        url: 'https://tr.pronouns.page',
        published: true,
        symbol: 'ğ',
        family: 'turkic',
    },
    {
        code: 'vi',
        walsCode: 'vie',
        name: 'Tiếng Việt',
        nameEnglish: 'Vietnamese',
        url: 'https://vi.pronouns.page',
        published: true,
        symbol: 'ớ',
        family: 'vietic',
    },
    {
        code: 'ar',
        walsCode: 'ams',
        name: 'العربية',
        nameEnglish: 'Arabic',
        url: 'https://ar.pronouns.page',
        published: true,
        symbol: 'ش',
        family: 'semitic',
        extra: 'الفصحى',
    },
    {
        code: 'ru',
        walsCode: 'rus',
        name: 'Русский',
        nameEnglish: 'Russian',
        url: 'https://ru.pronouns.page',
        published: true,
        symbol: 'й',
        family: 'slavic',
    },
    {
        code: 'ua',
        walsCode: 'ukr',
        name: 'Українська',
        nameEnglish: 'Ukrainian',
        url: 'https://ua.pronouns.page',
        published: true,
        symbol: 'ї',
        family: 'slavic',
    },
    {
        code: 'ja',
        walsCode: 'jpn',
        name: '日本語',
        nameEnglish: 'Japanese',
        url: 'https://ja.pronouns.page',
        published: true,
        symbol: 'の',
        family: 'japonic',
    },
    {
        code: 'ko',
        walsCode: 'kor',
        name: '한국어',
        nameEnglish: 'Korean',
        url: 'https://ko.pronouns.page',
        published: false,
        symbol: '인',
        family: 'koreanic',
    },
    {
        code: 'yi',
        walsCode: 'ydd',
        name: 'ייִדיש',
        nameEnglish: 'Yiddish',
        url: 'https://yi.pronouns.page',
        published: false,
        symbol: 'ש',
        family: 'germanic',
    },
    {
        code: 'zh',
        walsCode: 'mnd',
        name: '中文',
        nameEnglish: 'Mandarin Chinese',
        url: 'https://zh.pronouns.page',
        published: true,
        symbol: '人',
        family: '',
    },
    {
        code: 'tok',
        walsCode: null,
        name: 'toki pona',
        nameEnglish: 'Toki Pona',
        url: 'https://tok.pronouns.page',
        published: false,
        symbol: '⊡',
        family: 'constructed',
    },
] as const satisfies readonly LocaleData<string>[];

type Macrolanguages = 'no';

export type LocaleCode = typeof localeData[number]['code'] | Macrolanguages;

export const localeCodes = localeData.map<LocaleCode>((locale) => locale.code).concat('no');

// The specific values used in the generic are needed to ensure that internally, the class knows that the `code` is a string,
// and externally, that the code will always be a LocaleCode.
export class LocaleDescription<
    Code extends string = LocaleCode,
> {
    constructor(
        public readonly code: Code,
        public readonly walsCode: string | null,
        public readonly name: string,
        public readonly nameEnglish: string,
        public readonly url: string,
        public readonly published: boolean,
        public readonly symbol: string,
        public readonly family: string,
        public readonly extra: string | null = null,
    ) {}

    /**
    * The full name of the locale, including the extra information if available.
    *
    * @example
    * ```ts
    * const locale = new LocaleDescription('nn', 'nor', 'Norsk', 'Norwegian', 'https://nn.pronouns.page', true, 'æ', 'germanic', 'Nynorsk');
    * console.log(locale.fullName); // 'Norsk (Nynorsk)'
    * ```
    */
    get fullName(): string {
        return this.extra ? `${this.name} (${this.extra})` : this.name;
    }

    matches(filter: string): boolean {
        const filterNormalised = filter.toLocaleLowerCase();

        return [this.name, this.nameEnglish, this.extra ?? '', this.code, this.walsCode ?? '']
            .some((value) => value.toLocaleLowerCase().includes(filterNormalised));
    }
}

const locales = localeData.map(parseLocaleData);

export default locales;

export const findLocaleDescription = (code: LocaleCode): LocaleDescription => {
    return locales.find((locale) => locale.code === code)!;
};
