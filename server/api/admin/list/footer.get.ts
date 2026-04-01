import { shuffle } from 'lodash-es';
import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import type { Database } from '#server/db.ts';
import type { Config } from '~~/locale/config.ts';

const getAdminsFooter = defineCachedFunction(async (db: Database, config: Config) => {
    const fromDb = await db.all(SQL`
            SELECT u.username, p.footerName, p.footerAreas, p.locale
            FROM users u
                LEFT JOIN profiles p ON p.userId = u.id
            WHERE p.locale = ${config.locale}
                AND p.footerName IS NOT NULL AND p.footerName != ''
                AND p.footerAreas IS NOT NULL AND p.footerAreas != ''
        `);

    const fromConfig = config.contact.authors || [];

    return [...fromDb, ...fromConfig];
}, {
    name: 'admin-footer',
    getKey: (_db, config) => config.locale,
    maxAge: 24 * 60 * 60,
});

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const config = await loadConfig(locale);
    const db = useDatabase(event);
    return shuffle(await getAdminsFooter(db, config));
});
