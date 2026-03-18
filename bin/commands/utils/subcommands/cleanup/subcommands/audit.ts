import '#server/setup.ts';

import { DateTime } from 'luxon';
import { ulid } from 'ulid';
import z from 'zod';

import Command from '#bin/lib/command.ts';
import Option from '#bin/lib/option.ts';
import { AuditDatabase } from '#server/db.ts';

const Audit = new Command(
    'audit',
    {
        describe: 'Cleanup audit logs',
    },
    [
        new Option(
            'execute',
            {
                alias: 'e',
                demandOption: false,
                describe: 'Actually execute the cleanup instead of doing a dry run',
                type: 'boolean',
                default: false,
            },
            z.boolean().default(false),
        ),
        new Option(
            'months',
            {
                alias: 'm',
                demandOption: false,
                describe: 'Number of months to keep (default: 18)',
                type: 'number',
                default: 18,
            },
            z.number().int().positive().default(18),
        ),
    ],
    [],
);

Audit.handle = async (argv) => {
    const execute = argv.execute as boolean;

    console.log(execute ? 'WILL REMOVE ENTRIES!' : 'Dry run');

    const cutoff = DateTime.local().minus({ months: argv.months as number });
    const cutoffId = ulid(cutoff.toMillis());

    console.log(`Removing entries older than ${cutoff.toISO()} (${cutoffId})`);

    const db = new AuditDatabase();

    const count = (await db.get<{ c: number }>(
        `SELECT COUNT(*) as c FROM audit_log WHERE id < ?`,
        [cutoffId],
    ))!.c;

    console.log(`Found ${count} entries to remove`);

    if (execute) {
        await db.exec(`DELETE FROM audit_log WHERE id < ?`, [cutoffId]);
    }
};

export default Audit;
