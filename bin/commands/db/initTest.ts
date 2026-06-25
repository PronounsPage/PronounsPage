import '#server/dotenv.ts';

import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { defineCommand, projectDir } from '#bin/commands/command.ts';
import { MainDatabase } from '#server/db.ts';
import { env } from '#server/env.ts';
import jwt from '#server/jwt.ts';
import type { UserRow } from '#server/utils/user.ts';

// This module creates a test user in the database with the username "admin"
// that has the "*" role. It also creates an authentication token for the user,
// and returns the token. This token can be used to authenticate as the admin
// user in tests.

// This module should never be used in production code. It is only for testing
// purposes.
export default defineCommand({
    command: 'init-test',
    describe: 'Initializes the test database with a test user and prints an authentication token for that user.',
    handler: async () => {
        if (env !== 'development') {
            console.error('This script should only be run in development mode');
            process.exit(1);
        }

        const db = new MainDatabase();
        await db.migrate({ migrationsPath: `${projectDir}/migrations` });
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
});
