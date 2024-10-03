import { Router } from 'express';
import { rootDir } from '~/server/paths.ts';
import { loadSuml, loadSumlFromBase } from '../loader.ts';
import { buildPronoun, buildPronounUsage, parsePronounGroups, parsePronouns } from '../../src/buildPronoun.ts';
import { buildList, handleErrorAsync } from '../../src/helpers.ts';
import { Example, PronounLibrary } from '../../src/classes.ts';
import { caches } from '../../src/cache.ts';
import { Translator } from '../../src/translator.ts';
import type { Pronoun } from '../../src/classes.ts';
import { loadTsv } from '../../src/tsv.ts';
import md5 from 'js-md5';
import assert from 'assert';
import fetch from 'node-fetch';
import type { PronounExamplesData } from '../../locale/data.ts';

const translations = loadSuml('translations');
const baseTranslations = loadSumlFromBase('locale/_base/translations');

const translator = new Translator(translations, baseTranslations, global.config);

const pronouns = parsePronouns(global.config, loadTsv(`${rootDir}/data/pronouns/pronouns.tsv`));
const pronounGroups = parsePronounGroups(loadTsv(`${rootDir}/data/pronouns/pronounGroups.tsv`));
const pronounLibrary = new PronounLibrary(global.config, pronounGroups, pronouns);

const buildExample = (e: PronounExamplesData): Example => new Example(
    Example.parse(e.singular),
    Example.parse(e.plural || e.singular),
    e.isHonorific,
);

const requestExamples = (r: string[] | undefined): PronounExamplesData[] => {
    if (!r || !r.length) {
        return loadTsv('pronouns/examples');
    }

    return buildList(function* () {
        for (const rr of r) {
            const [singular, plural, isHonorific] = rr.split('|');
            yield { singular, plural, isHonorific: !!isHonorific };
        }
    });
};

const addExamples = (pronoun: Pronoun, examples: PronounExamplesData[]): string[] => {
    return buildList(function* () {
        for (const example of examples) {
            yield buildExample(example).format(pronoun);
        }
    });
};

const modifyPronoun = (pronoun: Pronoun, examples: string[] | undefined) => {
    const modifiedPronoun: any = pronoun;
    modifiedPronoun.examples = addExamples(pronoun, requestExamples(examples));
    modifiedPronoun.name = pronoun.name();
    delete modifiedPronoun.config;
    delete modifiedPronoun.hidden;
};

const router = Router();

router.get('/pronouns', handleErrorAsync(async (req, res) => {
    const pronouns: Record<string, Pronoun> = {};
    for (const [name, pronoun] of Object.entries(pronouns)) {
        if (pronoun.hidden) {
            continue;
        }
        pronouns[name] = pronoun;
    }
    for (const pronoun of Object.values(pronouns)) {
        modifyPronoun(pronoun, req.query.examples as string[] | undefined);
    }
    return res.json(pronouns);
}));

router.get('/pronouns/:pronoun*', handleErrorAsync(async (req, res) => {
    const pronoun = buildPronoun(
        pronouns,
        req.params.pronoun + req.params[0],
        global.config,
        translator,
    );
    if (pronoun) {
        modifyPronoun(pronoun, req.query.examples as string[] | undefined);
    }
    return res.json(pronoun);
}));

router.get('/pronouns-name/:pronoun*', handleErrorAsync(async (req, res) => {
    const path = (req.params.pronoun + req.params[0]).split('/')
        .map((p) => decodeURIComponent(p))
        .join('/');
    const usage = buildPronounUsage(pronounLibrary, path, global.config, translator);
    if (usage === null) {
        return res.status(404).json({ error: 'Not found' });
    }
    return res.json(usage.short.options.join(usage.short.glue));
}));

router.get('/remote-pronouns-name/:locale/:pronoun*', handleErrorAsync(async (req, res) => {
    assert(req.locales.hasOwnProperty(req.params.locale));
    const pronoun = req.params.pronoun + req.params[0];
    const name = await caches.pronounNames(`${req.params.locale}/${md5(pronoun)}.txt`).fetch(async () => {
        const encodedPronoun = pronoun.split('/')
            .map((p) => encodeURIComponent(p))
            .join('/');
        const res = await (await fetch(`${req.locales[req.params.locale].url}/api/pronouns-name/${encodedPronoun}`)).json();
        if (typeof res === 'object' && res.error) {
            return pronoun;
        }
        return res;
    });

    return res.json(name);
}));

export default router;
