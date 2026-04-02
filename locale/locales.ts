const localeData = [
    ['_', null, 'Base', 'Base', 'https://pronouns.page', false, '_', 'germanic'],
    ['de', 'ger', 'Deutsch', 'German', 'https://pronomen.net', true, 'ß', 'germanic'],
    ['es', 'spa', 'Español', 'Spanish', 'https://pronombr.es', true, 'ñ', 'romance'],
    ['eo', null, 'Esperanto', 'Esperanto', 'https://pronomejo.net', true, 'ĥ', 'constructed'],
    ['en', 'eng', 'English', 'English', 'https://en.pronouns.page', true, 'þ', 'germanic'],
    ['et', 'est', 'Eesti keel', 'Estoanian', 'https://et.pronouns.page', true, 'õ', 'finnish'],
    ['fo', 'far', 'Føroyskt', 'Faroese', 'https://fornovn.fo', true, 'ð', 'germanic'],
    ['fr', 'fre', 'Français', 'French', 'https://pronoms.fr', true, 'ç', 'romance'],
    ['ga', 'gle', 'Gaeilge', 'Irish', 'https://ga.pronouns.page', false, 'á', 'celtic'],
    ['gl', 'glc', 'Galego', 'Galician', 'https://gl.pronouns.page', false, 'ñ', 'romance'],
    ['he', 'heb', 'עברית', 'Hebrew', 'https://he.pronouns.page', false, 'ע', 'semitic'],
    ['hu', 'hun', 'Magyar', 'Hungarian', 'https://hu.pronouns.page', false, 'ő', 'uralic'],
    ['it', 'ita', 'Italiano', 'Italian', 'https://pronom.it', true, 'à', 'romance'],
    ['lad', 'lno', 'Ladino', 'Ladin', 'https://lad.pronouns.page', true, 'ny', 'romance', 'Djudezmo'],
    ['hbs', 'hbs', 'Naški', 'BCMS', 'https://hbs.pronouns.page', false, 'ć', 'slavic', 'BCMS'],
    ['nl', 'dut', 'Nederlands', 'Dutch', 'https://nl.pronouns.page', true, 'ĳ', 'germanic'],
    ['nb', 'nor', 'Norsk', 'Norwegian', 'https://nb.pronouns.page', true, 'æ', 'germanic', 'Bokmål'],
    ['nn', 'nor', 'Norsk', 'Norwegian', 'https://nn.pronouns.page', true, 'æ', 'germanic', 'Nynorsk'],
    ['pl', 'pol', 'Polski', 'Polish', 'https://zaimki.pl', true, 'ą', 'slavic'],
    ['pt', 'por', 'Português', 'Portuguese', 'https://pt.pronouns.page', true, 'ã', 'romance'],
    ['ro', 'rom', 'Română', 'Romanian', 'https://ro.pronouns.page', true, 'ă', 'romance'],
    ['sv', 'swe', 'Svenska', 'Swedish', 'https://sv.pronouns.page', true, 'å', 'germanic'],
    ['tr', 'tur', 'Türkçe', 'Turkish', 'https://tr.pronouns.page', true, 'ğ', 'turkic'],
    ['vi', 'vie', 'Tiếng Việt', 'Vietnamese', 'https://vi.pronouns.page', true, 'ớ', 'vietic'],
    ['ar', 'ams', 'العربية', 'Arabic', 'https://ar.pronouns.page', true, 'ش', 'semitic', 'الفصحى'],
    ['ru', 'rus', 'Русский', 'Russian', 'https://ru.pronouns.page', true, 'й', 'slavic'],
    ['ua', 'ukr', 'Українська', 'Ukrainian', 'https://ua.pronouns.page', true, 'ї', 'slavic'],
    ['ja', 'jpn', '日本語', 'Japanese', 'https://ja.pronouns.page', true, 'の', 'japonic'],
    ['ko', 'kor', '한국어', 'Korean', 'https://ko.pronouns.page', false, '인', 'koreanic'],
    ['yi', 'ydd', 'ייִדיש', 'Yiddish', 'https://yi.pronouns.page', false, 'ש', 'germanic'],
    ['zh', 'mnd', '中文', 'Mandarin Chinese', 'https://zh.pronouns.page', true, '人', ''],
    ['tok', null, 'toki pona', 'Toki Pona', 'https://tok.pronouns.page', false, '⊡', 'constructed'],
] as const;

// 'no' is a macrolanguage
export type LocaleCode = typeof localeData[number][0] | 'no';

export class LocaleDescription<Code extends string = LocaleCode> {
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

const locales = localeData
    .map(
        (data) => new LocaleDescription<typeof data[0]>(
            ...(data as [typeof data[0], string | null, string, string, string, boolean, string, string, string | null]),
        ),
    );

export default locales;

export const findLocaleDescription = (code: LocaleCode): LocaleDescription => {
    return locales.find((locale) => locale.code === code)!;
};
