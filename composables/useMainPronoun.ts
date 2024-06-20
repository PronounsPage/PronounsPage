import { useRuntimeConfig } from 'nuxt/app';
import { computed } from 'vue';
import { pronounLibrary, pronouns } from '../src/data.ts';
import { buildPronoun } from '../src/buildPronoun.ts';
import opinions from '../src/opinions.ts';
import type { Pronoun } from '../src/classes.ts';
import type { Profile } from '../src/profile.ts';
import useConfig from './useConfig.ts';
import type { Translator } from '../src/translator';

export interface PronounOpinion {
    link: string;
    pronoun: Pronoun | string;
    opinion: string;
}

export default (profile: Profile, translator: Translator) => {
    const runtimeConfig = useRuntimeConfig();
    const config = useConfig();
    const pronounOpinions = computed((): PronounOpinion[] => {
        const pronounOpinions: PronounOpinion[] = [];
        if (!profile) {
            return pronounOpinions;
        }
        for (const { value: pronoun, opinion } of profile.pronouns) {
            let link = pronoun
                .trim()
                .replace(new RegExp(`^${runtimeConfig.public.baseUrl}`), '')
                .replace(new RegExp(`^${runtimeConfig.public.baseUrl.replace(/^https?:\/\//, '')}`), '')
                .replace(new RegExp('^/'), '');

            try {
                link = decodeURIComponent(link);
            } catch {
                continue;
            }

            if (!link.startsWith(':') && config.locale !== 'tok') {
                link = link.toLowerCase();
            }

            const linkNorm = link.toLowerCase();
            if (linkNorm === config.pronouns.any) {
                pronounOpinions.push({
                    link,
                    pronoun: translator.translate('pronouns.any.short'),
                    opinion,
                });
                continue;
            }

            const prefix = `${config.pronouns.any}:`;
            if (linkNorm.startsWith(prefix)) {
                const merged = pronounLibrary.byKey()[linkNorm.substring(prefix.length)];
                if (merged) {
                    pronounOpinions.push({
                        link,
                        pronoun: merged.short(translator),
                        opinion,
                    });
                    continue;
                }
            }

            if (config.pronouns.null && config.pronouns.null.routes && config.pronouns.null.routes.includes(linkNorm) ||
                config.pronouns.mirror && config.pronouns.mirror.route === linkNorm
            ) {
                pronounOpinions.push({
                    link,
                    pronoun: link.replace(/:+/g, ' '),
                    opinion,
                });
                continue;
            }

            const pronounEntity = buildPronoun(pronouns, link, config, translator);

            if (pronounEntity) {
                pronounOpinions.push({
                    link,
                    pronoun: pronounEntity,
                    opinion,
                });
            }
        }
        return pronounOpinions;
    });
    const mainPronoun = computed((): Pronoun | null => {
        if (!config.profile.editorEnabled || !config.profile.flags?.defaultPronoun) {
            return null;
        }
        let mainPronoun = buildPronoun(pronouns, config.profile.flags?.defaultPronoun, config, translator);
        let mainOpinion = -1;
        for (const { pronoun, opinion } of pronounOpinions.value) {
            if (typeof pronoun === 'string') {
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
