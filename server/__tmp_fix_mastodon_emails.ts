import './setup.ts';

import readline from 'readline';

import dbConnection from './db.ts';

import { normaliseExternalId } from '~/server/express/user.ts';

// TODO remove export after deployment migration

const fix = async (): Promise<void> => {
    const db = await dbConnection();

    const data = (await db.all<{ id: string; email: string; type: string; payload: string }>(`
        SELECT u.id, u.email, a.type, a.payload
        FROM users u
        LEFT JOIN authenticators a on a.userId = u.id
        WHERE a.type in ('mastodon', 'indieauth')
    `));

    const changes = {} as Record<string, string>;
    // @ts-expect-error ugh, whatever
    for (const { id, email, type, payload } of data) {
        let payloadId;
        try {
            payloadId = JSON.parse(payload).id;
        } catch (e) {
            console.error(e);
            continue;
        }

        if (type === 'mastodon') {
            if (email === payloadId) {
                changes[id] = `${normaliseExternalId(payloadId)}@mastodon.oauth`;
                console.log(id, email, '->', changes[id]);
            } else {
                console.log(id, email, '(unchanged)');
            }
        } else if (type === 'indieauth') {
            if (email === `indieauth@${normaliseExternalId(payloadId)}`) {
                changes[id] = `${normaliseExternalId(payloadId)}@indieauth.oauth`;
                console.log(id, email, '->', changes[id]);
            } else {
                console.log(id, email, '(unchanged)');
            }
        }
    }

    console.log(changes);

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    rl.question('Do you want to persist the changes? (y/n): ', async (answer) => {
        if (answer.toLowerCase() === 'y') {
            console.log('Proceeding...');

            for (const [id, email] of Object.entries(changes)) {
                await db.get(`
                    UPDATE users
                    SET email='${email}'
                    WHERE id='${id}'
                `);
            }
        } else {
            console.log('Operation cancelled.');
            process.exit(0);
        }
        rl.close();
    });
};

fix();
