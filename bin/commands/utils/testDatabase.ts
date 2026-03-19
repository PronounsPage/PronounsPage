import '#server/dotenv.ts';

import SQL from 'sql-template-strings';
import { ulid } from 'ulid';
import type { CommandModule } from 'yargs';

import { MainDatabase } from '#server/db.ts';
import { env } from '#server/env.ts';
import type { UserRow } from '#server/express/user.ts';
import jwt from '#server/jwt.ts';

const TestDatabase: CommandModule = {
    command: 'test-database',
    describe: 'Initializes the test database with a test user and prints an authentication token for that user.',
    handler: async () => {
        const __dirname = process.cwd();

        if (env !== 'development') {
            console.error('This script should only be run in development mode');
            process.exit(1);
        }

        const db = new MainDatabase();
        await db.migrate({ migrationsPath: `${__dirname}/../migrations` });
        await db.get(SQL`
            INSERT OR IGNORE INTO users (id, username, usernameNorm, email, roles, avatarSource, lastActive)
            VALUES (
                ${ulid()},
                'admin',
                'admin',
                'admin@example.com',
                '*',
                null,
                strftime('%s','now')*1000
            )
        `);

        const adminId = (await db.get<{ id: UserRow['id'] }>(SQL`
            SELECT id FROM users WHERE username = 'admin'
        `))?.id;

        if (typeof adminId !== 'string') {
            console.error('Admin user was not created successfully');
            process.exit(1);
        }

        const adminUser = {
            id: adminId,
            username: 'admin',
            email: 'admin@example.com',
            roles: '*',
            authenticated: true,
        };

        const token = await jwt.sign('_', adminUser, '3650d', process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '');
        await db.close();

        console.log(token);
    },
};

export default TestDatabase;
