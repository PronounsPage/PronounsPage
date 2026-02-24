import { computed } from 'vue';

import useConfig from './useConfig.ts';

import { buildPronoun, buildPronounUsage } from '#shared/buildPronoun.ts';
import type { Pronoun, PronounLibrary, PronounUsage } from '#shared/classes.ts';
import opinions from '#shared/opinions.ts';
import type { Profile } from '#shared/profile.ts';
import type { Translator } from '#shared/translations/translator.ts';
import { getUrlForLocale } from '~~/app/src/domain.ts';

export interface PronounOpinion extends PronounUsage {
    link: string;
    opinion: string;
}

export default (
    pronounLibrary: PronounLibrary,
    profile: Ref<Partial<Pick<Profile, 'pronouns'>> | null>,
    translator: Translator,
) => {
    const config = useConfig();
    const pronouns = pronounLibrary.pronouns;
    const pronounOpinions = computed((): PronounOpinion[] => {
        if (!profile.value) {
            return [];
        }
        return (profile.value.pronouns ?? [])
            .map(({ value: pronoun, opinion }) => {
                const baseUrl = getUrlForLocale(config.locale);
                let link = pronoun
                    .trim()
                    .replace(new RegExp(`^${baseUrl}`), '')
                    .replace(new RegExp(`^${baseUrl.replace(/^https?:\/\//, '')}`), '')
                    .replace(new RegExp('^/'), '');

                try {
                    link = decodeURIComponent(link);
                } catch {
                    return;
                }

                const usage = buildPronounUsage(pronounLibrary, link, config, translator);
                if (usage) {
                    return {
                        ...usage,
                        link,
                        opinion,
                    };
                }
            })
            .filter((usage) => usage !== undefined);
    });
    const mainPronoun = computed((): Pronoun | null => {
        if (!config.profile.editorEnabled || !config.profile.flags?.defaultPronoun) {
            return null;
        }
        let mainPronoun = buildPronoun(pronouns, config.profile.flags?.defaultPronoun, config, translator);
        let mainOpinion = -1;
        for (const { pronoun, opinion } of pronounOpinions.value) {
            if (!pronoun) {
                continue;
            }
            const opinionValue = opinions[opinion]?.value || 0;
            if (opinionValue > mainOpinion) {
                mainPronoun = pronoun;
                mainOpinion = opinionValue;
            }
        }

        return mainPronoun;
    });
    return {
        pronounOpinions,
        mainPronoun,
    };
};
