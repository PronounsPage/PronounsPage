import * as Sentry from '@sentry/node';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { defineCommand } from '#bin/commands/command.ts';
import { loadTranslator } from '#server/data.ts';
import { MainDatabase } from '#server/db.ts';
import mailer from '#server/mailer.ts';
import { newDate } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';

export default defineCommand({
    command: 'accounts',
    describe: 'Cleanup inactive accounts',
    builder: (yargs) => yargs
        .option('execute', {
            alias: 'e',
            demandOption: false,
            describe: 'Actually execute the cleanup instead of doing a dry run',
            type: 'boolean',
            default: false,
        })
        .usage('Usage: $0 cleanup accounts [-e]'),
    handler: async (argv) => {
        const now = +newDate();
        const day = 24 * (60 ** 2) * 1000;
        const month = 30 * day;
        const week = 7 * day;

        const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

        console.log(argv.execute ? 'WILL EXECUTE!' : 'Dry run');

        const db = new MainDatabase();

        await db.get('PRAGMA foreign_keys = ON');

        console.log('--- Finding totally empty cards ---');

        const emptyProfiles = await db.all<{ id: string }>(SQL`
            SELECT id
            FROM profiles
            WHERE
                names = '[]'
                AND pronouns = '[]'
                AND description = ''
                AND links = '[]'
                AND flags = '[]'
                AND customFlags = '[]'
                AND events = '[]'
                AND customEvents = '[]'
                AND words like '%[]%[]%[]%[]%'
                AND (lastUpdate is null or lastUpdate < ${ulid(now - week)})
        `);

        console.log(emptyProfiles, emptyProfiles.length);
        if (argv.execute) {
            for (const { id } of emptyProfiles) {
                await db.get(SQL`DELETE FROM profiles WHERE id = ${id}`);
            }
        }

        console.log('--- Fetching ids to warn ---');

        const usersToWarn = await db.all<Pick<User, 'id' | 'username' | 'email' | 'bannedReason'>>(`
            SELECT u.id, u.username, u.email, u.bannedReason
            FROM users u
            WHERE
                inactiveWarning IS NULL
                AND u.activeSubscription = 0
                AND (
                    (
                        u.id NOT IN (SELECT DISTINCT p.userId FROM profiles p)
                        AND lastActive < ${now - month}
                    )
                    OR bannedReason IS NOT NULL
                )
        `);

        console.log(usersToWarn.length);

        const translator = await loadTranslator('en');

        for (const user of usersToWarn) {
            console.log('warn', user);
            if (argv.execute) {
                try {
                    const userRefreshed = await db.get<
                        Pick<User, 'id' | 'username' | 'email' | 'bannedReason' | 'inactiveWarning'>
                    >(SQL`
                    SELECT u.id, u.username, u.email, u.bannedReason, u.inactiveWarning
                    FROM users u
                    WHERE u.id = ${user.id}
                `);
                    if (userRefreshed!.inactiveWarning !== null) {
                        continue;
                    }

                    if (userRefreshed!.email.endsWith('.oauth')) {
                        await db.get(SQL`
                        UPDATE users SET inactiveWarning = ${now - week - 1000}
                        WHERE id = ${userRefreshed!.id}
                    `);
                        continue;
                    }
                    await db.get(SQL`UPDATE users SET inactiveWarning = ${now} WHERE id = ${userRefreshed!.id}`);
                    if (userRefreshed!.bannedReason !== null) {
                        continue;
                    }
                    await mailer(userRefreshed!.email, 'inactivityWarning', translator, {
                        username: userRefreshed!.username,
                    });
                } catch (error) {
                    Sentry.captureException(error);
                }
                await sleep(3000);
            }
        }

        console.log('--- Fetching ids to remove ---');

        const usersToRemove = await db.all<Pick<User, 'id' | 'username' | 'email'>>(`
            SELECT u.id, u.username, u.email
            FROM users u
            WHERE (
                (
                    u.id NOT IN (SELECT DISTINCT p.userId FROM profiles p)
                    AND lastActive < ${now - month}
                    AND inactiveWarning IS NOT NULL
                    AND inactiveWarning < ${now - week}
                )
                OR (
                    bannedReason IS NOT NULL
                    AND inactiveWarning IS NOT NULL
                    AND inactiveWarning < ${now - month}
                )
                )
        `);

        console.log(usersToRemove.length);

        for (const user of usersToRemove) {
            console.log('remove', user);
            if (argv.execute) {
                await db.get(`DELETE FROM users WHERE id = '${user.id}'`);
            }
        }

        await db.close();
    },
});
