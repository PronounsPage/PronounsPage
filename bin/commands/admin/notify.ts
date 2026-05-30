import SQL from 'sql-template-strings';

import { defineCommand } from '#bin/commands/command.ts';
import { loadTranslator } from '#server/data.ts';
import { MainDatabase } from '#server/db.ts';
import mailer from '#server/mailer.ts';
import { fetchStats } from '#server/utils/admin.ts';
import type { UserRow } from '#server/utils/user.ts';
import { newDate, isGrantedForUser, PermissionAreas } from '#shared/helpers.ts';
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
        return PermissionAreas.Users;
    }
    if (rawArea === 'mutual-aid') {
        return PermissionAreas.Community;
    }
    if (['translations-missing', 'translations-awaiting'].includes(rawArea)) {
        return PermissionAreas.Translations;
    }
    if (rawArea === 'translations-unmerged') {
        return PermissionAreas.Code;
    }
    return rawArea as PermissionAreas;
};

export default defineCommand({
    command: 'notify',
    describe: 'Notify admins about entries awaiting moderation',
    builder: (yargs) => yargs,
    handler: async (_argv) => {
        const db = new MainDatabase();

        const stats = await fetchStats(db);

        const awaitingModeration: { type: string; locale: LocaleCode | null; c: number }[] = [];

        if (!stats) {
            console.error('No stats calculated, cannot send out emails!');
            return;
        }

        if (stats.overall.userReports > 0) {
            awaitingModeration.push({ type: 'reports', locale: null, c: stats.overall.userReports });
        }
        if (stats.overall.bansPending > 0) {
            awaitingModeration.push({ type: 'ban-proposals', locale: null, c: stats.overall.bansPending });
        }

        for (const [localeCode, localeStats] of Object.entries(stats.locales)) {
            if (!localeStats.published) {
                continue;
            }
            const locale = localeCode as LocaleCode;
            const items: { type: string; c: number }[] = [
                { type: 'nouns', c: localeStats.nouns.awaiting },
                { type: 'inclusive', c: localeStats.inclusive.awaiting },
                { type: 'terms', c: localeStats.terms.awaiting },
                { type: 'sources', c: localeStats.sources.awaiting },
                { type: 'names', c: localeStats.names.awaiting },
                { type: 'mutual-aid', c: localeStats.mutualAid.awaiting },
                { type: 'translations-missing', c: localeStats.translations.missing },
                { type: 'translations-awaiting', c: localeStats.translations.awaitingApproval },
                { type: 'translations-unmerged', c: localeStats.translations.awaitingMerge },
            ];
            for (const item of items) {
                if (item.c > 0) {
                    awaitingModeration.push({ type: item.type, locale, c: item.c });
                }
            }
        }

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
});
