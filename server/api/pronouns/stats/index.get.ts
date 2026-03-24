import SQL from 'sql-template-strings';

import { getLocale, loadPronouns, loadTranslator } from '#server/data.ts';
import type { ProfileRow } from '#server/express/profile.ts';
import { checkPermission } from '#server/utils/auth.ts';
import { getPronounsByNormalisedAlias, normalisePronounPath } from '#shared/buildPronoun.ts';
import { PermissionAreas } from '#shared/helpers.ts';
import { normaliseSentiment, resolveOpinion, sumSentiments } from '#shared/opinions.ts';
import type { KeyableSentiment } from '#shared/opinions.ts';
import type { Profile } from '#shared/profile.ts';
import { getUrlForLocale } from '~/src/domain.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Basic);

    const locale = getLocale(event);
    const baseUrl = getUrlForLocale(locale);

    const db = useDatabase(event);
    const profiles = await db.all<Pick<ProfileRow, 'opinions' | 'pronouns'>>(
        SQL`select opinions, pronouns from profiles where locale = ${locale}`,
    );

    const [translator, pronouns] = await Promise.all([loadTranslator(locale), loadPronouns(locale)]);
    const pronounsByNormalisedAlias = getPronounsByNormalisedAlias(pronouns);

    const pronounStats: Record<string, Partial<Record<KeyableSentiment, number>>> = {};

    for (const profile of profiles) {
        const profileOpinions: Profile['opinions'] = JSON.parse(profile.opinions);
        const profilePronouns: Profile['pronouns'] = JSON.parse(profile.pronouns);
        for (const profilePronoun of profilePronouns) {
            let pronounPath = normalisePronounPath(profilePronoun.value, baseUrl);
            if (Object.hasOwn(pronounsByNormalisedAlias, pronounPath)) {
                pronounPath = pronounsByNormalisedAlias[pronounPath].canonicalName;
            }
            if (pronounPath.match(/^\d+$/)) {
                // there are some invalid pronoun paths which consist only of a number
                // these get sorted at the beginning due to how Object.fromEntries works
                pronounPath = `_${pronounPath}`;
            }
            const opinion = resolveOpinion(profilePronoun.opinion, profileOpinions, translator);
            const sentiment = normaliseSentiment(opinion?.sentiment);
            pronounStats[pronounPath] ??= {};
            pronounStats[pronounPath][sentiment] = (pronounStats[pronounPath][sentiment] ?? 0) + 1;
        }
    }

    return Object.fromEntries(Object.entries(pronounStats)
        .toSorted(([_pathA, a], [_pathB, b]) => sumSentiments(b) - sumSentiments(a)));
});
