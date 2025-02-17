import assert from 'assert';

import { Router } from 'express';
import { getH3Event } from 'h3-express';

import type { PronounExamplesData } from '../../locale/data.ts';
import { buildPronoun, buildPronounUsage } from '../../src/buildPronoun.ts';
import { Example } from '../../src/classes.ts';
import type { Pronoun } from '../../src/classes.ts';
import { buildList, handleErrorAsync } from '../../src/helpers.ts';

import type { LocaleDescription } from '~/locale/locales.ts';
import {
    getLocale,
    loadConfig,
    loadPronounExamples,
    loadPronounLibrary,
    loadPronouns,
    loadTranslator,
} from '~/server/data.ts';

const buildExample = (e: PronounExamplesData): Example => new Example(
    Example.parse(e.singular),
    Example.parse(e.plural || e.singular),
    Example.parse(e.null || e.singular),
    Example.parse(e.null_plural || e.plural || e.singular),
    e.isHonorific,
);

const requestExamples = (pronounExamples: PronounExamplesData[], r: string[] | undefined): PronounExamplesData[] => {
    if (!r || !r.length) {
        return pronounExamples;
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

interface PublicPronoun extends Omit<Pronoun, 'config' | 'hidden' | 'name'> {
    examples: string[];
    name: string;
}

const makePublicPronoun = (
    pronoun: Pronoun,
    pronounExamples: PronounExamplesData[],
    examples: string[] | undefined,
): PublicPronoun => {
    const publicPronoun: any = pronoun.clone();
    publicPronoun.examples = addExamples(pronoun, requestExamples(pronounExamples, examples));
    publicPronoun.name = pronoun.name();
    delete publicPronoun.config;
    delete publicPronoun.hidden;
    return publicPronoun;
};

const router = Router();

router.get('/pronouns', handleErrorAsync(async (req, res) => {
    const locale = getLocale(getH3Event(req));
    const [pronouns, pronounExamples] = await Promise.all([loadPronouns(locale), loadPronounExamples(locale)]);

    const publicPronouns: Record<string, PublicPronoun> = {};
    for (const [name, pronoun] of Object.entries(pronouns)) {
        if (pronoun.hidden) {
            continue;
        }
        publicPronouns[name] = makePublicPronoun(pronoun, pronounExamples, req.query.examples as string[] | undefined);
    }
    return res.json(publicPronouns);
}));

router.get('/pronouns/:pronoun*', handleErrorAsync(async (req, res) => {
    const locale = getLocale(getH3Event(req));
    const [config, translator, pronouns, pronounExamples] = await Promise.all([
        loadConfig(locale),
        loadTranslator(locale),
        loadPronouns(locale),
        loadPronounExamples(locale),
    ]);

    const pronoun = buildPronoun(pronouns, req.params.pronoun + req.params[0], config, translator);
    if (!pronoun) {
        return res.status(404).json({ error: 'Not found' });
    }
    return res.json(makePublicPronoun(pronoun, pronounExamples, req.query.examples as string[] | undefined));
}));

router.get('/pronouns-name/:pronoun*', handleErrorAsync(async (req, res) => {
    const locale = getLocale(getH3Event(req));
    const [config, translator, pronounLibrary] =
        await Promise.all([loadConfig(locale), loadTranslator(locale), loadPronounLibrary(locale)]);

    const path = (req.params.pronoun + req.params[0]).split('/')
        .map((p) => decodeURIComponent(p))
        .join('/');
    const usage = buildPronounUsage(pronounLibrary, path, config, translator);
    if (usage === null) {
        return res.status(404).json({ error: 'Not found' });
    }
    return res.json(usage.short.options.join(usage.short.glue));
}));

const getPronounName = defineCachedFunction(async (
    locale: string,
    pronoun: string,
    locales: Record<string, LocaleDescription>,
) => {
    const encodedPronoun = pronoun.split('/')
        .map((p) => encodeURIComponent(p))
        .join('/');
    const res = await (await fetch(`${locales[locale].url}/api/pronouns-name/${encodedPronoun}`)).json();
    if (typeof res === 'object' && res.error) {
        return pronoun;
    }
    return res;
}, {
    name: 'pronouns-name',
    getKey: (locale, pronoun) => `${locale}:${pronoun}`,
    maxAge: 24 * 60 * 60,
});

router.get('/remote-pronouns-name/:locale/:pronoun*', handleErrorAsync(async (req, res) => {
    assert(Object.hasOwn(req.locales, req.params.locale));
    const pronoun = req.params.pronoun + req.params[0];
    return res.json(await getPronounName(req.params.locale, pronoun, req.locales));
}));

export default router;
