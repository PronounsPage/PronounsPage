import '#server/setup.ts';

import SQL from 'sql-template-strings';
import type { CommandModule } from 'yargs';

import { loadTranslator } from '#server/data.ts';
import { MainDatabase } from '#server/db.ts';
import mailer from '#server/mailer.ts';
import type { UserRow } from '#server/utils/user.ts';
import { newDate, isGrantedForUser } from '#shared/helpers.ts';
import type { PermissionAreas } from '#shared/helpers.ts';
import { findLocaleDescription } from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const shouldNotify = (frequency: number) => {
    if (frequency === 0) {
        return false;
    }

    if (frequency === 7) {
        return newDate().getDay() === 6; // Saturdays
    }

    return true;
};

const normaliseArea = (rawArea: string): PermissionAreas => {
    if (['reports', 'ban-proposals'].includes(rawArea)) {
        return 'users' as PermissionAreas;
    }
    if (rawArea === 'mutual-aid') {
        return 'community' as PermissionAreas;
    }
    return rawArea as PermissionAreas;
};

export default {
    command: 'notify',
    describe: 'Notify admins about entries awaiting moderation',
    builder: (yargs) => yargs,
    handler: async (_argv) => {
        const db = new MainDatabase();

        const awaitingModeration = [
            ...await db.all<{ type: 'reports'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'reports' as type, null as locale, count(*) as c
            FROM reports
            WHERE isHandled = 0
        `),
            ...await db.all<{ type: 'ban-proposals'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'ban-proposals' as type, null as locale, (
                SELECT count(*)
                FROM ban_proposals p
                         LEFT JOIN users u ON p.userId = u.id
                WHERE u.bannedBy IS NULL
            ) as c
        `),
            ...await db.all<{ type: 'nouns'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'nouns' as type, locale, count(*) as c
            FROM nouns
            WHERE approved = 0 AND deleted=0
            GROUP BY locale
        `),
            ...await db.all<{ type: 'inclusive'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'inclusive' as type, locale, count(*) as c
            FROM inclusive
            WHERE approved = 0 AND deleted=0
            GROUP BY locale
        `),
            ...await db.all<{ type: 'terms'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'terms' as type, locale, count(*) as c 
            FROM terms
            WHERE approved = 0 AND deleted=0
            GROUP BY locale
        `),
            ...await db.all<{ type: 'sources'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'sources' as type, locale, count(*) as c
            FROM sources
            WHERE approved = 0 AND deleted=0
            GROUP BY locale
        `),
            ...await db.all<{ type: 'names'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'names' as type, locale, count(*) as c
            FROM names
            WHERE approved = 0 AND deleted=0
            GROUP BY locale
        `),
            ...await db.all<{ type: 'translations'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'translations' as type, locale, count(*) as c
            FROM translations
            WHERE status = 0 OR status = 1
            GROUP BY locale
        `),
            ...await db.all<{ type: 'reports'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'reports' as type, null as locale, count(*) as c
            FROM reports
            WHERE isHandled = 0
        `),
            ...await db.all<{ type: 'ban-proposals'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'ban-proposals' as type, null as locale, (
                SELECT count(*)
                FROM ban_proposals p
                    LEFT JOIN users u ON p.userId = u.id
                WHERE u.bannedBy IS NULL
            ) as c
        `),
            ...await db.all<{ type: 'mutual-aid'; locale: LocaleCode; c: number }>(SQL`
            SELECT 'mutual-aid' as type, locale, count(*) as c
            FROM aid_flyer
            WHERE approved = 0 AND deleted = 0
            GROUP BY locale
        `),
        ].filter((r) => r.c > 0);

        if (!awaitingModeration.length) {
            console.log('No entries awaiting moderation');
            return;
        }

        const admins = await db.all<Pick<UserRow, 'email' | 'roles' | 'adminNotifications'>>(SQL`
        SELECT email, roles, adminNotifications
        FROM users
        WHERE roles != '' AND roles != '*-external'
    `);

        const awaitingModerationGrouped: Record<string, { [k: string]: { [k: string]: number } }> = {};
        let count = 0;
        for (const m of awaitingModeration) {
            for (const admin of admins) {
                const area = normaliseArea(m.type);
                if ((isGrantedForUser(admin, m.locale, area)) && shouldNotify(admin.adminNotifications)) {
                    awaitingModerationGrouped[admin.email] ||= {};
                    awaitingModerationGrouped[admin.email][m.locale || '*'] ||= {};
                    awaitingModerationGrouped[admin.email][m.locale || '*'][m.type] = m.c;
                }
            }
            count += m.c;
        }

        console.log('Entries awaiting moderation: ', count);

        for (const email in awaitingModerationGrouped) {
            if (!Object.hasOwn(awaitingModerationGrouped, email)) {
                continue;
            }
            const stats = awaitingModerationGrouped[email];

            let statsHtml = '<ul>';
            let countForAdmin = 0;
            for (const [locale, areas] of Object.entries(awaitingModerationGrouped[email])) {
                const localeName = locale === '*' ? 'Global' : findLocaleDescription(locale as LocaleCode).name;
                const localeCount = Object.values(areas).reduce((sum, c) => sum + c, 0);
                statsHtml += `<li><strong>${localeName} (${localeCount})</strong><ul>`;
                for (const [area, count] of Object.entries(areas)) {
                    statsHtml += `<li>${area}: ${count}`;
                    countForAdmin += count;
                }
                statsHtml += `</ul></li>`;
            }

            console.log('Sending email:', email, stats);

            await mailer(
                email,
                'moderationSummary',
                await loadTranslator('_'),
                {
                    count: countForAdmin,
                    stats: statsHtml,
                },
            );
        }

        await db.close();
    },
} as CommandModule<object, { locales: string; publishers: string }>;
