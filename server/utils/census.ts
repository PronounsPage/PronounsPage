import type { H3Event } from 'h3';
import sha1 from 'sha1';
import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export interface CensusRow {
    id: string;
    locale: string;
    edition: string;
    userId: string | null;
    fingerprint: string | null;
    answers: string;
    writins: string;
    ip: string | null;
    userAgent: string | null;
    suspicious: number;
    troll: number | null;
    relevant: number | null;
}

export const buildCensusFingerprint = (event: H3Event): string => {
    const headers = getRequestHeaders(event);
    const ipHeader = headers['x-forwarded-for'] || headers.remoteAddress || headers.ips || headers.ip || '';
    return sha1(`
        ${ipHeader}
        ${headers['user-agent']}
        ${headers['accept-language']}
    `);
};

export const hasCensusFinished = async (event: H3Event): Promise<boolean> => {
    const config = await loadConfig(getLocale(event));

    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    if (user) {
        const byUser = await db.get(SQL`
            SELECT * FROM census_deduplication
            WHERE locale = ${config.locale}
            AND edition = ${config.census.latestEdition}
            AND userId = ${user.id}
        `);
        return !!byUser;
    }

    const byFingerprint = await db.get(SQL`
        SELECT * FROM census_deduplication
        WHERE locale = ${config.locale}
        AND edition = ${config.census.latestEdition}
        AND fingerprint = ${buildCensusFingerprint(event)}
        AND userId IS NULL
    `);

    return !!byFingerprint;
};
