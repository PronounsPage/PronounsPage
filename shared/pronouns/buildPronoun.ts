import compressor from '#shared/compressor.ts';
import { isEmoji, splitByEscapableSeparator, unescapeControlSymbols } from '#shared/helpers.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';
import { InterchangeablePronoun, Pronoun } from '#shared/pronouns/pronoun.ts';
import type { PronounOrInterchangeablePronoun, PronounUsage } from '#shared/pronouns/pronoun.ts';
import { PronounGroup } from '#shared/pronouns/pronounGroup.ts';
import type { PronounLibrary } from '#shared/pronouns/pronounLibrary.ts';
import type { Translator } from '#shared/translations/translator.ts';
import { isEnabled } from '~~/locale/config.ts';
import type { Config, ConfigWithEnabled } from '~~/locale/config.ts';
import type { PronounData, PronounGroupData } from '~~/locale/data.ts';

export const normaliseKey = (key: string): string => {
    return key.toLowerCase();
};

export const normalisePronounPath = (path: string, baseUrl: string): string => {
    path = path
        .trim()
        .toLowerCase()
        .replace(new RegExp(`^${baseUrl}`), '')
        .replace(new RegExp(`^${baseUrl.replace(/^https?:\/\//, '')}`), '')
        .replace(new RegExp('^/'), '');

    try {
        return decodeURIComponent(path);
    } catch {
        return path;
    }
};

export const getPronounsByNormalisedAlias = (pronouns: Record<string, Pronoun>): Record<string, Pronoun> => {
    const pronounsByNormalisedAlias: Record<string, Pronoun> = {};
    for (const [base, pronoun] of Object.entries(pronouns)) {
        pronounsByNormalisedAlias[normaliseKey(base)] = pronoun;
        for (const alias of pronoun.aliases) {
            pronounsByNormalisedAlias[normaliseKey(alias)] = pronoun;
        }
    }
    return pronounsByNormalisedAlias;
};

export const getPronoun = (pronouns: Record<string, Pronoun>, key: string): Pronoun | undefined => {
    return getPronounsByNormalisedAlias(pronouns)[normaliseKey(key)];
};

const conditionalKeyPlaceHolder = /#\/([^/]+)\/(\w+)?#/;
const unconditionalKeyPlaceholder = /#/g;

const buildMorphemeFromTemplate = (key: string, template: string): MorphemeValue => {
    const variants = template.split('|');
    for (const variant of variants) {
        const conditionalMatch = variant.match(conditionalKeyPlaceHolder);
        if (conditionalMatch) {
            if (key.match(new RegExp(conditionalMatch[1], conditionalMatch[2]))) {
                return { spelling: variant.replace(conditionalKeyPlaceHolder, key), pronunciation: false };
            }
        } else {
            return { spelling: variant.replace(unconditionalKeyPlaceholder, key), pronunciation: false };
        }
    }
    return { spelling: template, pronunciation: false };
};

interface PronounTemplate {
    description: string;
    kind: 'null' | 'emoji';
    normative?: boolean;
    morphemes: Record<string, string>;
    plural?: boolean;
    pluralHonorific?: boolean;
    aliases?: string[];
    history?: string;
}

const buildPronounFromTemplate = (
    config: ConfigWithEnabled<'pronouns'>,
    key: string,
    template: PronounTemplate,
): Pronoun => {
    return new Pronoun(
        config,
        template.kind,
        key,
        template.description,
        template.normative || false,
        Object.fromEntries(config.pronouns.morphemes.map((morpheme) => {
            return [morpheme, Object.hasOwn(template.morphemes, morpheme) ? [buildMorphemeFromTemplate(key, template.morphemes[morpheme])] : []];
        })),
        template.plural ?? false,
        template.pluralHonorific ?? false,
        template.aliases || [],
        `${template.history || ''}{#break/}__generator__`.replace(/^\{#break\/}/, ''),
        null,
        null,
        null,
        false,
    );
};

export const NULL_PRONOUNS_MAXLENGTH = 32;

const isModifier = (chunk: string, key: string, translator: Translator): boolean => {
    // use both locale and base translations to ensure backwards compatibility if key gets translated
    return chunk === `:${translator.translate(key)}` || chunk === `:${translator.get(key, true)}`;
};

const extractModifierValue = (chunk: string, key: string, translator: Translator): string | null => {
    // use both locale and base translations to ensure backwards compatibility if key gets translated
    const prefixes = [`:${translator.translate(key)}=`, `:${translator.get(key, true)}=`];
    for (const prefix of prefixes) {
        if (chunk.startsWith(prefix)) {
            return chunk.substring(prefix.length);
        }
    }
    return null;
};

const buildPronounFromSlashes = (
    config: ConfigWithEnabled<'pronouns'>,
    path: string,
    translator: Translator,
): Pronoun | null => {
    if (!config.pronouns.generator.enabled) {
        return null;
    }
    const chunks = splitByEscapableSeparator(path, '/');
    let plural = false;
    let pluralHonorific = false;
    let description = '';
    const morphemeValues: MorphemeValue[][] = [];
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
                    description = unescapeControlSymbols(descriptionModifierValue)!;
                }
            }
        } else {
            if (chunk === '~') {
                morphemeValues.push([]);
            } else if (chunk === ' ') {
                morphemeValues.push([{ spelling: '', pronunciation: false }]);
            } else {
                const values = splitByEscapableSeparator(chunk, '&');
                morphemeValues.push(values.map((value) => ({
                    spelling: unescapeControlSymbols(value)!,
                    pronunciation: false,
                })));
            }
        }
    }
    if (description.length > Pronoun.DESCRIPTION_MAXLENGTH) {
        return null;
    }
    const slashMorphemes = config.pronouns.generator.slashes === true
        ? config.pronouns.morphemes
        : config.pronouns.generator.slashes;
    if (slashMorphemes && morphemeValues.length === slashMorphemes.length) {
        return new Pronoun(
            config,
            'custom',
            `${morphemeValues[0]?.[0]?.spelling ?? ''}/${morphemeValues[1]?.[0]?.spelling ?? ''}`,
            description,
            false,
            Object.fromEntries(config.pronouns.morphemes.map((morpheme) => {
                const index = slashMorphemes.indexOf(morpheme);
                return [morpheme, morphemeValues[index] ?? []];
            })),
            plural,
            pluralHonorific,
            [],
            '__generator__',
        );
    }
    return null;
};

export const buildPronoun = (
    pronouns: Record<string, Pronoun>,
    path: string | null,
    config: Config,
    translator: Translator,
): PronounOrInterchangeablePronoun | null => {
    if (!path || !isEnabled(config, 'pronouns')) {
        return null;
    }

    for (const prefix of config.pronouns.sentence ? config.pronouns.sentence.prefixes : []) {
        if (`/${path}`.startsWith(`${prefix}/`)) {
            path = path.substring(prefix.length);
            break;
        }
    }

    const pronounsByNormalisedAlias = getPronounsByNormalisedAlias(pronouns);

    let pronounStr: (string | null)[] = path.split(',');

    const memberPronouns = splitByEscapableSeparator(pronounStr[0]!, '&')
        .map((key) => normaliseKey(key))
        .map((key) => pronounsByNormalisedAlias[key])
        .filter((pronoun) => pronoun !== undefined);

    const base = memberPronouns.length > 1 ? new InterchangeablePronoun(memberPronouns) : memberPronouns[0] ?? null;

    let baseArray = base instanceof Pronoun ? base.toArray() : null;
    // i know, it's ugly… didn't think about BC much and now it's a huge mess…
    const pronounStrLen = pronounStr.map((x) => x!.startsWith('!') ? parseInt(x!.substring(1)) : 1).reduce((c, a) => c + a, 0);
    if (config.locale === 'de') {
        // only migrate the four original morphemes as the generator has not supported more morphemes
        const oldMorphemeVersions = [
            ['pronoun_n', 'pronoun_d', 'pronoun_a', 'possessive_determiner_m_n'],
            ['pronoun_n', 'pronoun_d', 'pronoun_a', 5, 'possessive_determiner_m_n', 15]
                .flatMap((morphemeOrIgnoredCount): (string | null)[] => {
                    if (typeof morphemeOrIgnoredCount === 'string') {
                        return [morphemeOrIgnoredCount];
                    }
                    return new Array(morphemeOrIgnoredCount).fill(null);
                }),
        ];
        for (const oldMorphemeVersion of oldMorphemeVersions) {
            if (pronounStrLen === oldMorphemeVersion.length + 2) {
                const baseArrayWithDowngradedMorphemes = oldMorphemeVersion.map((morpheme) => {
                    if (morpheme === null || !base || base instanceof InterchangeablePronoun) {
                        return null;
                    }
                    return base.morphemes[morpheme].map((morphemeValue) => morphemeValue.spelling).join('&');
                }).concat(baseArray ? baseArray.slice(baseArray.length - 2) : ['0', '']);
                const uncompressed = compressor.uncompress(pronounStr, baseArrayWithDowngradedMorphemes, config.locale);
                pronounStr = config.pronouns.morphemes.map((morpheme) => {
                    const index = oldMorphemeVersion.indexOf(morpheme);
                    if (index >= 0) {
                        return uncompressed[index];
                    }
                    return null;
                }).concat(uncompressed.slice(uncompressed.length - 2));
                break;
            }
        }
    } else if (config.locale === 'pl' && baseArray && pronounStrLen < 31) {
        baseArray.splice(baseArray.length - 10, 1);
        if (pronounStrLen < 30) {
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
        : Pronoun.from(compressor.uncompress(pronounStr, baseArray, config.locale), config);

    if (!pronoun && config.pronouns.emoji !== false && isEmoji(path)) {
        pronoun = buildPronounFromTemplate(config, path, {
            ...config.pronouns.emoji,
            kind: 'emoji',
        });
    }

    if (!pronoun && config.pronouns.null && config.pronouns.null.morphemes && path.startsWith(':') &&
        path.length <= NULL_PRONOUNS_MAXLENGTH + 1) {
        pronoun = buildPronounFromTemplate(config, path.substring(1), {
            kind: 'null',
            description: config.pronouns.null.routes.map((variant) => {
                return `{#link to=|/${variant}|}${translator.translate('pronouns.null.header', { variant })}{/link}`;
            }).join(' / '),
            history: translator.translate('pronouns.null.description'),
            morphemes: config.pronouns.null.morphemes,
        });
    }

    if (!pronoun && config.pronouns.generator.slashes !== false) {
        return buildPronounFromSlashes(config, path, translator);
    }

    return pronoun;
};

export const buildPronounUsage = (
    pronounLibrary: PronounLibrary,
    path: string,
    config: Config,
    translator: Translator,
): PronounUsage | null => {
    const normalisedPath = normaliseKey(path);
    if (config.pronouns.null && config.pronouns.null.routes?.includes(normalisedPath)) {
        return { short: { options: [translator.translate('pronouns.null.short', { variant: normalisedPath })] } };
    }
    if (config.pronouns.mirror && config.pronouns.mirror.routes.includes(normalisedPath)) {
        const short = translator.translate('pronouns.mirror.short', { variant: normalisedPath });
        return { short: { options: [short] } };
    }
    if (config.pronouns.any) {
        if (config.pronouns.any === normalisedPath) {
            return { short: { options: [translator.translate('pronouns.any.short')] } };
        }
        const prefix = `${config.pronouns.any}:`;
        if (normalisedPath.startsWith(prefix)) {
            const merged = pronounLibrary.byKey()[normalisedPath.substring(prefix.length)];
            if (merged) {
                return { short: { options: [translator.translate('pronouns.any.group.short', { group: merged.key })] } };
            }
        }
    }
    if (config.pronouns.ask && config.pronouns.ask.routes.includes(normalisedPath)) {
        return { short: { options: [translator.translate('pronouns.ask.short', { variant: normalisedPath })] } };
    }

    const pronoun = buildPronoun(pronounLibrary.pronouns, path, config, translator);
    if (pronoun === null) {
        return null;
    }
    if (pronoun.kind === 'interchangeable') {
        const options = pronoun.memberPronouns.map((memberPronoun) => memberPronoun.name());
        return { short: { options, glue: ` ${translator.translate('pronouns.or')} ` }, pronoun };
    } else {
        return { short: { options: [pronoun.name()] }, pronoun };
    }
};

export const buildAnyPronounsList = (config: Config, pronounLibrary: PronounLibrary): string[] => {
    if (!config.pronouns.any) {
        return [];
    }

    return [config.pronouns.any, ...Object.keys(pronounLibrary.byKey()).map((key) => `${config.pronouns.any}:${key}`)];
};

export const parsePronouns = (
    config: Config,
    pronounsData: PronounData<string>[],
): Record<string, Pronoun> => {
    if (!isEnabled(config, 'pronouns')) {
        return {};
    }

    return Object.fromEntries(pronounsData.map((pronounData) => {
        const aliases = pronounData.key.replace(/،/g, ',').split(',');

        const pronoun = new Pronoun(
            config,
            'canonical',
            aliases[0],
            pronounData.description,
            pronounData.normative,
            Object.fromEntries(config.pronouns.morphemes.map((morpheme) => {
                let chunks: string[];
                if (pronounData[morpheme] === null) {
                    // empty cells are parsed as null in dynamic parse mode,
                    // but it should be treated as an empty string for simplicity in the table
                    chunks = [''];
                } else if (pronounData[morpheme] === '~') {
                    // to really describe that a pronoun does not support a morpheme,
                    // tilde is used to describe it as missing (similar to null in yaml)
                    chunks = [];
                } else {
                    chunks = pronounData[morpheme].split('&');
                }
                const values = chunks.map((chunk): MorphemeValue => {
                    const [spelling, pronunciation] = chunk.split('|');
                    return { spelling, pronunciation: pronounData.pronounceable ? pronunciation : false };
                });

                return [morpheme, values];
            })),
            pronounData.plural,
            pronounData.pluralHonorific,
            aliases.slice(1),
            pronounData.history ?? '',
            pronounData.thirdForm,
            pronounData.smallForm,
            pronounData.sourcesInfo,
            pronounData.hidden ?? false,
        );
        return [aliases[0], pronoun];
    }));
};

export const parsePronounGroups = (pronounGroupsData: PronounGroupData[]): PronounGroup[] => {
    return pronounGroupsData.map((pronounGroupData) => {
        return new PronounGroup(
            pronounGroupData.name,
            pronounGroupData.pronouns ? pronounGroupData.pronouns.replace(/،/g, ',').split(',') : [],
            pronounGroupData.description,
            pronounGroupData.key || null,
            pronounGroupData.hidden ?? false,
        );
    });
};
