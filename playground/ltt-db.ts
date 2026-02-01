import '../server/setup.ts';
import { inspect } from 'util';

import { MainDatabase } from '../server/db.ts';

import { linkedTextToMarkdown } from './ltt.ts';

const columnsToTranslate = {
    inclusive: ['insteadOf', 'say', 'because', 'clarification'],
    names: ['meaning', 'nameDaysComment', 'pros', 'cons', 'notablePeople'],
    terms: ['term', 'original', 'definition'],
    profiles: ['credentials'],
};

async function main() {
    const args = process.argv.slice(2);
    const execute = args.includes('--execute');

    const db = new MainDatabase();

    const values = {};
    const stats = {};
    const statements = [];
    for (const [table, columns] of Object.entries(columnsToTranslate)) {
        values[table] = {};
        stats[table] = {};
        for (const column of columns) {
            console.log(`Processing ${table}.${column}`);
            values[table][column] = {};
            stats[table][column] = { count: 0, examples: [] };
            let query = `SELECT id, ${column} as value FROM ${table} WHERE ${column} IS NOT NULL`;
            if (table !== 'profiles') {
                query += ' AND deleted = 0';
            }
            for (const { id, value } of await db.all<{ id: string; value: string }>(query)) {
                if (!value) {
                    continue;
                }
                const translatedValue = linkedTextToMarkdown(value);
                if (translatedValue !== value) {
                    values[table][column][id] = { value, translatedValue };
                    stats[table][column].count++;
                    if (stats[table][column].examples.length < 10) {
                        stats[table][column].examples.push({ value, translatedValue });
                    }
                    const stmt = await db.db.prepare(
                        `UPDATE ${table} SET ${column} = ? WHERE id = ?`,
                        [translatedValue, id],
                    );
                    statements.push(stmt);
                }
            }
        }
    }

    console.log(`\nStatements prepared: ${statements.length}\n`);
    console.log(inspect(stats, {
        depth: null,
        colors: true,
    }));

    if (execute) {
        console.log(`\nExecuting…`);
        for (const stmt of statements) {
            await stmt.run();
        }
        console.log(`Executed successfully!`);
    } else {
        console.log(`\nRun with --execute to persist translations`);
    }
}

main();
