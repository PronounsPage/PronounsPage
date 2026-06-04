import fs from 'fs';

import Plausible from 'plausible-api';
import SQL from 'sql-template-strings';
import { decodeTime, ulid } from 'ulid';

import { loadTranslator, loadPronouns, loadPronounGroups, loadPronounExamples } from './data.ts';
import type { Database } from './db.ts';
import { loadSuml } from './loader.ts';
import mailer from './mailer.ts';

import { deepListKeys, newDate } from '#shared/helpers.ts';
import { listMissingTranslations } from '#shared/translations/missingTranslations.ts';
import { calendarEventsByLocale } from '~~/locale/calendar.ts';
import { isEnabled } from '~~/locale/config.ts';
import type { Config } from '~~/locale/config.ts';
import type { LocaleCode, LocaleDescription } from '~~/locale/locales.ts';
import type { Translations } from '~~/locale/translations.ts';

const formatDate = (d: Date): string => {
    return `${
        d.getFullYear()
    }-${
        (d.getMonth() + 1).toString().padStart(2, '0')
    }-${
        d.getDate().toString()
            .padStart(2, '0')
    }`;
};

export const buildChart = (rows: { id: string }[], cumulative = true): Record<string, number> => {
    const dates = rows.map((row) => new Date(decodeTime(row.id)));

    const chart: Record<string, number> = {};

    let loop = dates[0];
    const end = dates[dates.length - 1];
    while (loop <= end) {
        chart[formatDate(loop)] = 0;
        loop = new Date(loop.setDate(loop.getDate() + 1));
    }
    if (!loop) {
        return {};
    }
    chart[formatDate(loop)] = 0;

    for (const date of dates) {
        chart[formatDate(date)]++;
    }

    if (!cumulative) {
        return chart;
    }

    const cumChart: Record<string, number> = {};
    let cum = 0;
    for (const [date, count] of Object.entries(chart)) {
        cum += count;
        cumChart[date] = cum;
    }

    return cumChart;
};

const plausibleClient = new Plausible(process.env.PLAUSIBLE_API_KEY!, `${process.env.NUXT_PUBLIC_PLAUSIBLE_API_HOST}/api/v1/stats`);

interface PlausibleData {
    visitors: number;
    pageviews: number;
    visit_duration: number;
    realTimeVisitors: number;
}

const checkPlausible = async (url: string): Promise<PlausibleData | undefined> => {
    try {
        const domain = url.replace(new RegExp('^https?://'), '');
        const plausible = await plausibleClient.aggregate(domain, '30d', ['visitors', 'pageviews', 'visit_duration']) as PlausibleData;
        plausible.realTimeVisitors = await plausibleClient.getRealtimeVisitors(domain);
        return plausible;
    } catch {
        return undefined;
    }
};

const checkHeartbeat = async (): Promise<Record<string, { uptime: number; avgResponseTime: number }>> => {
    const heartbeat: Record<string, { uptime: number; avgResponseTime: number }> = {};
    /* eslint-disable no-empty */
    try {
        const payload = (await (await fetch(`${process.env.NUXT_PUBLIC_HEARTBEAT_LINK}/30d.json`)).json()).pages as
            Record<string, { uptime: number; avgResponseTime: number }>;
        for (const [page, pageStats] of Object.entries(payload)) {
            if (page.startsWith('dns-')) {
                continue;
            }
            heartbeat[`https://${page}`] = {
                uptime: pageStats.uptime,
                avgResponseTime: pageStats.avgResponseTime,
            };
        }
    } catch {}

    return heartbeat;
};

const deduplicateAdminMail = (projectDir: string, type: string, seconds: number): boolean => {
    const filename = `${projectDir}/dedup-${type}`;
    if (!fs.existsSync(filename)) {
        fs.writeFileSync(filename, `${+newDate()}`);
        return true;
    }

    try {
        const lastSent = new Date(parseInt(fs.readFileSync(filename).toString()));
        if (newDate().getTime() - lastSent.getTime() < seconds * 1000) {
            return false;
        }
    } catch { /* ignore */ }

    fs.writeFileSync(filename, `${+newDate()}`);
    return true;
};

export interface LocaleStats {
    locale: LocaleCode;
    users: number;
    monthlyActiveUsers?: number;
    data: OverallStatsData | LocaleStatsData;
}

export interface OverallStatsData {
    admins: number;
    userReports: number;
    bansPending: number;
    heartbeat: { uptime: number; avgResponseTime: number };
    plausible: PlausibleData | undefined;
    cardsQueue: number;
    linksQueue: number;
    subscriptions: { activeMonthly: number; activeYearly: number; expired: number };
}

interface LocaleModuleStats {
    enabled: boolean;
    approved: number;
    awaiting: number;
}

export interface LocaleStatsData {
    published: boolean;
    pronouns: { enabled: boolean; count: number; groups: number; examples: number };
    nouns: LocaleModuleStats;
    inclusive: LocaleModuleStats;
    terms: LocaleModuleStats;
    sources: LocaleModuleStats;
    names: LocaleModuleStats;
    mutualAid: LocaleModuleStats;
    census: { enabled: boolean; editions: number; avgUsefulResponses: number };
    blog: { enabled: boolean; posts: number };
    links: { enabled: boolean; count: number };
    english: { enabled: boolean };
    calendar: { enabled: boolean; events: number };
    translations: { count: number; missing: number; awaitingApproval: number; awaitingMerge: number };
    heartbeat: { uptime: number; avgResponseTime: number };
    plausible: PlausibleData | undefined;
}

export const calculateStats = async (
    db: Database,
    locales: LocaleDescription[],
    projectDir: string,
): Promise<LocaleStats[]> => {
    const translator = await loadTranslator('_');

    const id = ulid();

    const heartbeat = await checkHeartbeat();

    const cardsQueue = (await db.get('SELECT count(*) as c FROM profiles WHERE card = \'\' OR cardDark = \'\'') as { c: number }).c;
    if (cardsQueue > 64 && deduplicateAdminMail(projectDir, 'cards', 60 * 60)) {
        await mailer('technical@pronouns.page', 'cardsWarning', translator, { count: cardsQueue });
    }
    const linksQueue = (await db.get(
        `SELECT count(*) as c
        FROM links
        WHERE (expiresAt IS NULL OR expiresAt <= ${newDate().getTime() / 1000})`,
    ) as { c: number }).c;
    if (linksQueue > 256 && deduplicateAdminMail(projectDir, 'links', 60 * 60)) {
        await mailer('technical@pronouns.page', 'linksWarning', translator, { count: linksQueue });
    }

    const stats: LocaleStats[] = [];
    stats.push({
        locale: '_',
        users: (await db.get('SELECT count(*) AS c FROM users') as { c: number }).c,
        monthlyActiveUsers: (await db.get(
            `SELECT count(*) AS c
            FROM users
            WHERE lastActive >= ${newDate().getTime() - 30 * 24 * 60 * 60 * 1000}`,
        ) as { c: number }).c,
        data: {
            admins: (await db.get('SELECT count(*) AS c FROM users WHERE roles!=\'\'') as { c: number }).c,
            userReports: (await db.get(`SELECT count(*) AS c FROM reports
                LEFT JOIN users sus ON reports.userId = sus.id
                WHERE isHandled = 0 AND sus.username IS NOT NULL`) as { c: number }).c,
            bansPending: (await db.get('SELECT count(*) AS c FROM ban_proposals p LEFT JOIN users u ON p.userId = u.id WHERE u.bannedBy IS NULL') as { c: number }).c,
            heartbeat: heartbeat['https://pronouns.page'],
            plausible: await checkPlausible('https://pronouns.page'),
            cardsQueue,
            linksQueue,
            subscriptions: {
                activeMonthly: (await db.get('SELECT count(*) AS c FROM users WHERE activeSubscription = 1 AND subscriptionData LIKE \'%"plan":"monthly"%\'') as { c: number }).c,
                activeYearly: (await db.get('SELECT count(*) AS c FROM users WHERE activeSubscription = 1 AND subscriptionData LIKE \'%"plan":"yearly"%\'') as { c: number }).c,
                expired: (await db.get('SELECT count(*) AS c FROM users WHERE activeSubscription = 0 AND subscriptionData IS NOT NULL AND subscriptionData != \'{}\'') as { c: number }).c,
            },
        },
    });

    const baseTranslations = await loadSuml<Translations>('locale/_base/translations.suml');

    for (const locale of locales) {
        if (locale.code === '_') {
            continue;
        }

        const translations = await loadSuml<Translations>(`locale/${locale.code}/translations.suml`);
        const config = await loadSuml<Config>(`locale/${locale.code}/config.suml`);
        const translationsCount = deepListKeys(translations).length;
        const missingTranslationsCount = listMissingTranslations(translations, baseTranslations, config)
            .filter((k) => !k.startsWith('flags_alt.'))
            .length;

        const censusEnabled = isEnabled(config, 'census');
        const censusEditions = censusEnabled ? Object.keys(config.census.editions ?? {}).length : 0;
        let censusAvgUsefulResponses = 0;
        if (censusEnabled && censusEditions > 0) {
            const usefulByEdition = await db.all<{ c: number }>(
                SQL`SELECT COUNT(*) AS c FROM census WHERE locale=${locale.code} AND relevant=1 AND troll=0 GROUP BY edition`,
            );
            const totalUseful = usefulByEdition.reduce((sum, r) => sum + r.c, 0);
            censusAvgUsefulResponses = Math.round(totalUseful / censusEditions);
        }

        let pronounCount = 0;
        let pronounGroups = 0;
        let pronounExamples = 0;
        if (isEnabled(config, 'pronouns')) {
            try {
                const [pronouns, groups, examples] = await Promise.all([
                    loadPronouns(locale.code as LocaleCode),
                    loadPronounGroups(locale.code as LocaleCode),
                    loadPronounExamples(locale.code as LocaleCode),
                ]);
                pronounCount = Object.keys(pronouns).length;
                pronounGroups = groups.length;
                pronounExamples = examples.length;
            } catch { /* files missing */ }
        }

        let blogPosts = 0;
        if (isEnabled(config, 'blog')) {
            try {
                const blogDir = `locale/${locale.code}/blog`;
                if (fs.existsSync(blogDir)) {
                    blogPosts = fs.readdirSync(blogDir).filter((f) => f.endsWith('.md')).length;
                }
            } catch { /* no blog dir */ }
        }

        let calendarEvents = 0;
        if (isEnabled(config, 'calendar')) {
            try {
                const eventsFn = calendarEventsByLocale[locale.code as LocaleCode];
                if (eventsFn) {
                    calendarEvents = (await eventsFn()).length;
                }
            } catch { /* no events file */ }
        }

        stats.push({
            locale: locale.code,
            users: (await db.get(SQL`SELECT count(*) as c FROM profiles WHERE locale=${locale.code}`) as { c: number }).c,
            data: {
                published: locale.published,
                pronouns: { enabled: isEnabled(config, 'pronouns'), count: pronounCount, groups: pronounGroups, examples: pronounExamples },
                nouns: {
                    enabled: config.nouns?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM nouns WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM nouns WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                inclusive: {
                    enabled: config.inclusive?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM inclusive WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM inclusive WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                terms: {
                    enabled: config.terminology?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM terms WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM terms WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                sources: {
                    enabled: config.sources?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM sources WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM sources WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                names: {
                    enabled: config.names?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM names WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM names WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                census: { enabled: censusEnabled, editions: censusEditions, avgUsefulResponses: censusAvgUsefulResponses },
                mutualAid: {
                    enabled: config.mutualAid?.enabled ?? false,
                    approved: (await db.get(SQL`SELECT count(*) AS c FROM aid_flyer WHERE locale=${locale.code} AND approved=1 AND deleted=0`) as { c: number }).c,
                    awaiting: (await db.get(SQL`SELECT count(*) AS c FROM aid_flyer WHERE locale=${locale.code} AND approved=0 AND deleted=0`) as { c: number }).c,
                },
                blog: { enabled: isEnabled(config, 'blog'), posts: blogPosts },
                links: { enabled: isEnabled(config, 'links'), count: isEnabled(config, 'links') ? config.links.links?.length ?? 0 : 0 },
                english: { enabled: isEnabled(config, 'english') },
                calendar: { enabled: isEnabled(config, 'calendar'), events: calendarEvents },
                translations: {
                    count: translationsCount,
                    missing: missingTranslationsCount,
                    awaitingApproval: (await db.get(SQL`SELECT count(*) AS c FROM translations WHERE locale=${locale.code} AND status=0`) as { c: number }).c,
                    awaitingMerge: (await db.get(SQL`SELECT count(*) AS c FROM translations WHERE locale=${locale.code} AND status=1`) as { c: number }).c,
                },
                plausible: await checkPlausible(locale.url),
                heartbeat: heartbeat[locale.url],
            },
        });
    }

    const DOUBLE_APOSTROPHE = '\'\'';
    for (const statsLocale of stats) {
        await db.get(`REPLACE INTO stats (id, locale, users, data) VALUES (
            '${id}',
            '${statsLocale.locale}',
            ${statsLocale.users},
            '${JSON.stringify(statsLocale.data).replace(/'/g, DOUBLE_APOSTROPHE)}'
        )`);
    }

    return stats;
};
