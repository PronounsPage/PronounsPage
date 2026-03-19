import '#server/setup.ts';

import { DateTime } from 'luxon';
import { ulid } from 'ulid';
import type { CommandModule } from 'yargs';

import { AuditDatabase } from '#server/db.ts';

export default {
    command: 'audit',
    describe: 'Cleanup audit logs',
    builder: (yargs) => yargs
        .option('execute', {
            alias: 'e',
            demandOption: false,
            describe: 'Actually execute the cleanup instead of doing a dry run',
            type: 'boolean',
            default: false,
        })
        .option('months', {
            alias: 'm',
            demandOption: false,
            describe: 'Number of months to keep (default: 18)',
            type: 'number',
            default: 18,
        })
        .usage('Usage: $0 cleanup audit [-e] [-m <months>]'),
    handler: async (argv) => {
        console.log(argv.execute ? 'WILL REMOVE ENTRIES!' : 'Dry run');

        const cutoff = DateTime.local().minus({ months: argv.months });
        const cutoffId = ulid(cutoff.toMillis());

        console.log(`Removing entries older than ${cutoff.toISO()} (${cutoffId})`);

        const db = new AuditDatabase();

        const count = (await db.get<{ c: number }>(
            `SELECT COUNT(*) as c FROM audit_log WHERE id < ?`,
            [cutoffId],
        ))!.c;

        console.log(`Found ${count} entries to remove`);

        if (argv.execute) {
            await db.exec(`DELETE FROM audit_log WHERE id < ?`, [cutoffId]);
        }
    },
} as CommandModule<object, { execute: boolean; months: number }>;
