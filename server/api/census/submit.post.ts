import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import { getLocale, loadConfig } from '#server/data.ts';
import type { Config } from '~~/locale/config.ts';

const isRelevant = (config: Config, answers: Record<string, string>): boolean => {
    return config.census.editions![config.census.latestEdition!].relevant!.includes(answers.genderIdentity);
};

const isTroll = (config: Config, answers: Record<string, string>, writins: Record<string, string>): boolean | null => {
    if (Object.values(writins).filter((x) => !!x).length) {
        return null; // unknown, send to moderation
    }

    const hasAnswersToTextAnswers = Object.entries(
        config.census.editions![config.census.latestEdition!].questions,
    ).some(([key, question]) => {
        return question.type === 'textarea' && answers[key];
    });

    if (hasAnswersToTextAnswers) {
        return null; // unknown, send to moderation
    }

    return false; // no free-text provided
};

const boolToInt = (value: unknown): number | null => {
    switch (value) {
        case null:
            return null;
        case true:
            return 1;
        case false:
            return 0;
        default:
            throw `Invalid value ${value}`;
    }
};

export default defineEventHandler(async (event: H3Event) => {
    const locale = getLocale(event);
    const config = await loadConfig(locale);
    const body = await readBody(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const { user, rawUser } = await useAuthentication(event);

    const answers = JSON.parse(body.answers);
    const writins = JSON.parse(body.writins);

    const id = ulid();
    await db.get(SQL`
            INSERT INTO census (id, locale, edition, answers, writins, suspicious, relevant, troll)
            VALUES (
                ${id},
                ${config.locale},
                ${config.census.latestEdition},
                ${body.answers},
                ${body.writins},
                ${await hasCensusFinished(event)},
                ${boolToInt(isRelevant(config, answers))},
                ${boolToInt(isTroll(config, answers, writins))}
            )
        `);

    await db.get(SQL`INSERT INTO census_deduplication (locale, edition, userId, fingerprint) VALUES (
            ${config.locale},
            ${config.census.latestEdition},
            ${user ? user.id : null},
            ${buildCensusFingerprint(event)}
        )`);

    await auditLog(auditDb, { user, rawUser }, 'census/submitted_answer');

    return id;
});
