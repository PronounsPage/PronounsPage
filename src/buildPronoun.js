import { Pronoun } from './classes.js';
import Compressor from './compressor.js';
import { buildDict, isEmoji, unescapeControlSymbols } from './helpers.js';
import MORPHEMES from '../data/pronouns/morphemes.js';

export const addAliasesToPronouns = (pronouns) => {
    const pronounsWithAliases = {};
    for (const base in pronouns) {
        if (pronouns.hasOwnProperty(base)) {
            const pronoun = pronouns[base];
            pronounsWithAliases[base] = pronoun;
            for (const alias of pronoun.aliases) {
                pronounsWithAliases[alias] = pronoun;
            }
        }
    }
    return pronounsWithAliases;
};

export const getPronoun = (pronouns, id) => {
    return addAliasesToPronouns(pronouns)[id];
};

const conditionalKeyPlaceHolder = /#\/([^/]+)\/(\w+)?#/;
const unconditionalKeyPlaceholder = /#/g;

const buildMorphemeFromTemplate = (key, template) => {
    const variants = template.split('|');
    for (const variant of variants) {
        const conditionalMatch = variant.match(conditionalKeyPlaceHolder);
        if (conditionalMatch) {
            if (key.match(new RegExp(conditionalMatch[1], conditionalMatch[2]))) {
                return variant.replace(conditionalKeyPlaceHolder, key);
            }
        } else {
            return variant.replace(unconditionalKeyPlaceholder, key);
        }
    }
};

const buildPronounFromTemplate = (key, template) => {
    return new Pronoun(
        key,
        template.description,
        template.normative || false,
        buildDict(function*(morphemes) {
            for (const k in morphemes) {
                if (morphemes.hasOwnProperty(k)) {
                    yield [k, buildMorphemeFromTemplate(key, morphemes[k])];
                }
            }
        }, template.morphemes),
        [template.plural || false],
        [template.pluralHonorific || false],
        template.aliases || [],
        `${template.history || ''}@__generator__`.replace(/^@/, ''),
        false,
    );
};

const isModifier = (chunk, key, translator) => {
    // use both locale and base translations to ensure backwards compatibility if key gets translated
    return chunk === `:${translator.translate(key)}` || chunk === `:${translator.get(key, false, true)}`;
};

const extractModifierValue = (chunk, key, translator) => {
    // use both locale and base translations to ensure backwards compatibility if key gets translated
    const prefixes = [`:${translator.translate(key)}=`, `:${translator.get(key, false, true)}=`];
    for (const prefix of prefixes) {
        if (chunk.startsWith(prefix)) {
            return chunk.substring(prefix.length);
        }
    }
    return null;
};

const buildPronounFromSlashes = (config, path, translator) => {
    const chunks = path.split(/(?<!`)\//);
    let plural = false;
    let pluralHonorific = false;
    let description = '';
    const morphemeChunks = [];
    for (const chunk of chunks) {
        if (chunk.startsWith(':')) {
            if (config.pronouns.plurals && isModifier(chunk, 'pronouns.slashes.plural', translator)) {
                plural = true;
            } else if (config.pronouns.plurals && config.pronouns.honorifics &&
                isModifier(chunk, 'pronouns.slashes.pluralHonorific', translator)) {
                pluralHonorific = true;
            } else {
                const descriptionModifierValue =
                    extractModifierValue(chunk, 'pronouns.slashes.description', translator);
                if (descriptionModifierValue) {
                    description = unescapeControlSymbols(descriptionModifierValue);
                }
            }
        } else {
            if (chunk === '~') {
                morphemeChunks.push(null);
            } else if (chunk === ' ') {
                morphemeChunks.push('');
            } else {
                morphemeChunks.push(unescapeControlSymbols(chunk));
            }
        }
    }
    if (description.length > Pronoun.DESCRIPTION_MAXLENGTH) {
        return null;
    }
    const slashMorphemes = config.pronouns.slashes === true
        ? MORPHEMES
        : config.pronouns.slashes;
    if (slashMorphemes && morphemeChunks.length === slashMorphemes.length) {
        return new Pronoun(
            `${morphemeChunks[0]}/${morphemeChunks[1]}`,
            description,
            false,
            buildDict(function*() {
                for (const m of MORPHEMES) {
                    const index = slashMorphemes.indexOf(m);
                    yield [m, index === -1 ? null : morphemeChunks[index]];
                }
            }),
            [plural],
            [pluralHonorific],
            [],
            '__generator__',
            false,
        );
    }
};

export const buildPronoun = (pronouns, path, translator) => {
    if (!path) {
        return null;
    }

    const config = global.config || process.env.CONFIG;

    for (const prefix of config.pronouns.sentence ? config.pronouns.sentence.prefixes : []) {
        if (`/${path}`.startsWith(`${prefix}/`)) {
            path = path.substring(prefix.length);
            break;
        }
    }

    const pronounsWithAliases = addAliasesToPronouns(pronouns);

    const pronounStr = path.split(',');

    let base = null;
    for (const option of pronounStr[0].split('&')) {
        if (!base) {
            base = pronounsWithAliases[option];
        } else if (pronounsWithAliases[option]) {
            base = base.merge(pronounsWithAliases[option]);
        }
    }
    let baseArray = base ? base.toArray() : null;
    // i know, it's ugly… didn't think about BC much and now it's a huge mess…
    const pronounStrLen = pronounStr.map((x) => x.startsWith('!') ? parseInt(x.substring(1)) : 1).reduce((c, a) => c + a, 0);
    if (config.locale === 'pl' && baseArray && pronounStrLen < 31) {
        baseArray.splice(baseArray.length - 10, 1);
        if (pronounStr < 30) {
            baseArray = [
                ...baseArray.slice(0, 4),
                baseArray[5],
                baseArray[8],
                ...baseArray.slice(11),
            ];
        }
        if (pronounStrLen < 24) {
            baseArray.splice(2, 1);
        } else if (pronounStrLen < 23) {
            baseArray.splice(8, 1);
            baseArray.splice(2, 1);
        } else if (pronounStrLen < 22) {
            baseArray.splice(8, 1);
            baseArray.splice(8, 1);
            baseArray.splice(2, 1);
        }
    }

    let pronoun = pronounStr.length === 1
        ? base
        : Pronoun.from(Compressor.uncompress(pronounStr, baseArray, config.locale));

    if (!config) {
        return pronoun;
    }

    if (!pronoun && config.pronouns.emoji !== false && isEmoji(path)) {
        pronoun = buildPronounFromTemplate(path, config.pronouns.emoji);
    }

    if (!pronoun && config.pronouns.null && config.pronouns.null.morphemes && path.startsWith(':') && path.length < 12) {
        pronoun = buildPronounFromTemplate(path.substring(1), config.pronouns.null);
    }

    if (!pronoun && config.pronouns.slashes !== false) {
        return buildPronounFromSlashes(config, path, translator);
    }

    return pronoun;
};

export const parsePronouns = (pronounsRaw) => {
    return buildDict(function* () {
        for (const t of pronounsRaw) {
            const aliases = t.key.replace(/،/g, ',').split(',');

            yield [
                aliases[0],
                new Pronoun(
                    aliases[0],
                    t.description,
                    t.normative,
                    buildDict(function* () {
                        for (const morpheme of MORPHEMES) {
                            let value;
                            if (t[morpheme] === null) {
                                // empty cells are parsed as null in dynamic parse mode,
                                // but most of the time an empty string is intended
                                value = '';
                            } else if (t[morpheme] === '~') {
                                // to really describe that a pronoun does not support a morpheme,
                                // tilde is used to describe null as in yaml.
                                value = null;
                            } else {
                                value = t[morpheme];
                            }
                            yield [morpheme, value];
                        }
                    }),
                    [t.plural],
                    [t.pluralHonorific],
                    aliases.slice(1),
                    t.history,
                    t.pronounceable,
                    t.thirdForm,
                    t.smallForm,
                    t.sourcesInfo,
                ),
            ];
        }
    });
};
