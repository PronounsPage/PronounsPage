import Papa from 'papaparse';
import fs from 'fs';
import SQL from 'sql-template-strings';

import dbConnection from './db.ts';
import { loadSumlFromBase } from './loader.ts';
import allLocales from '../locale/locales.ts';
import { morphemeByCase } from '../locale/de/pronouns/morphemes.js';
import { addAliasesToPronouns, parsePronouns } from '../src/buildPronoun.ts';
import { Pronoun } from '../src/classes.ts';
import Compressor from '../src/compressor.js';
import { Translator } from '../src/translator.js';
import type { Config } from '../locale/config.ts';
import type { Translations } from '../locale/translations.ts';

const execute = process.env.EXECUTE === '1';
console.log(execute ? 'WILL EXECUTE!' : 'Dry run');

class Locale {
    code: string;
    versions: LocaleVersion[];
    config: Config;
    translator: Translator;
    pronounsWithAliases: Record<string, Pronoun>;

    constructor(
        code: string,
        morphemes: string[],
        config: Config,
        translator: Translator,
        pronounsWithAliases: Record<string, Pronoun>,
    ) {
        this.code = code;
        this.versions = [new LocaleVersion(
            morphemes,
            !!config.pronouns.plurals,
            !!config.pronouns.honorifics,
        )];
        this.config = config;
        this.translator = translator;
        this.pronounsWithAliases = pronounsWithAliases;
    }
}

class LocaleVersion {
    morphemes: string[];
    plurals: boolean;
    honorifics: boolean;

    constructor(morphemes: string[], plurals: boolean, honorifics: boolean) {
        this.morphemes = morphemes;
        this.plurals = plurals;
        this.honorifics = honorifics;
    }

    get expectedPartsCount(): number {
        return this.morphemes.length + (this.plurals ? 1 : 0) + (this.honorifics ? 1 : 0) + 1;
    }
}

const locales: Record<string, Locale> = {};

const baseTranslations = loadSumlFromBase('locale/_base/translations') as Translations;

for (const locale of allLocales) {
    const translations = loadSumlFromBase(`locale/${locale.code}/translations`) as Translations;
    const morphemes = await import(`../locale/${locale.code}/pronouns/morphemes.js`);
    const config = loadSumlFromBase(`locale/${locale.code}/config`) as Config;
    const pronouns = parsePronouns(Papa.parse(fs.readFileSync(`./locale/${locale.code}/pronouns/pronouns.tsv`).toString(), {
        dynamicTyping: true,
        header: true,
        skipEmptyLines: true,
        delimiter: '\t',
    }).data as Record<string, any>[]);
    locales[locale.code] = new Locale(
        locale.code,
        morphemes,
        config,
        new Translator(translations, baseTranslations, config),
        addAliasesToPronouns(pronouns),
    );
}

locales.de.versions.push(
    new LocaleVersion(
        [
            'pronoun',
            'possessive_determiner_f',
            'possessive_determiner_m',
            'possessive_determiner_n',
            'relative',
            'demonstrative',
        ].flatMap((base) => morphemeByCase(base)),
        true,
        false,
    ),
);
locales.de.versions.push(
    new LocaleVersion(
        [
            'pronoun_n',
            'pronoun_d',
            'pronoun_a',
            'possessive',
        ],
        true,
        false,
    ),
);

interface PronounOpinion {
    value: string;
    opinion: string;
}

const migratePronoun = (locale: Locale, pronounValue: string): string | null => {
    const chunks = pronounValue.split(',');
    if (chunks.length === 1) {
        return null;
    }
    const partsCount = chunks.map((x) => x.startsWith('!') ? parseInt(x.substring(1)) : 1).reduce((c, a) => c + a, 0);
    const matchedVersion = locale.versions.find((version) => version.expectedPartsCount === partsCount);
    if (!matchedVersion) {
        process.stderr.write(`could not find a matching version for '${pronounValue}' on '${locale.code}\n`);
        return null;
    }
    const morphemes = Object.fromEntries(matchedVersion.morphemes.map((morpheme, i) => {
        return [morpheme, chunks[i]];
    }));

    const base = locale.pronounsWithAliases[chunks[0]];
    const baseChunks = base ? base.toArray() : null;

    const data = Compressor.uncompress(chunks, baseChunks, locale);


    const pronoun = new Pronoun(
        `${morphemes[matchedVersion.morphemes[0]]}/${morphemes[matchedVersion.morphemes[1]]}`,
        data[data.length - 1],
        false,
        morphemes,
        locale.config.pronouns.plurals ? data[matchedVersion.morphemes.length].split('').map((p: string) => parseInt(p) === 1) : [false],
        locale.config.pronouns.honorifics ? data[matchedVersion.morphemes.length + 1].split('').map((p: string) => parseInt(p) === 1) : [false],
        [],
        '__generator__',
        false,
    );
    return pronoun.toStringSlashes(locale.config, locale.translator);
};

const migratePronouns = (locale: Locale, pronounOpinions: PronounOpinion[]): PronounOpinion[] => {
    return pronounOpinions.map((pronounOpinion) => {
        return {
            value: migratePronoun(locale, pronounOpinion.value) ?? pronounOpinion.value,
            opinion: pronounOpinion.opinion,
        };
    });
};

async function migrate(): Promise<void> {
    const db = await dbConnection();
    const profiles = await db.all<{ id: string, username: string, locale: string, pronouns: string }[]>(SQL`
        SELECT profiles.id, users.username, profiles.locale, profiles.pronouns FROM profiles
        JOIN users ON users.id = profiles.userId
    `);
    for (const profile of profiles) {
        const pronounsAfterMigration = JSON.stringify(migratePronouns(locales[profile.locale], JSON.parse(profile.pronouns)));
        if (pronounsAfterMigration !== profile.pronouns) {
            if (execute) {
                await db.get(SQL`UPDATE profiles SET pronouns = ${pronounsAfterMigration} WHERE id = ${profile.id}`);
            }
            process.stdout.write(
                `would change @${profile.username}, ${profile.locale}\n` +
                `from ${profile.pronouns}\n` +
                `to   ${pronounsAfterMigration}\n`,
            );
        }
    }
    await db.close();
}

await migrate();
