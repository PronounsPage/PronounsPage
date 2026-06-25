import SQL from 'sql-template-strings';
import { z } from 'zod';

import type { User } from '#shared/user';

export default defineWebAuthnRegisterEventHandler({
    // optional
    async validateUser(userBody, event) {
        // bonus: check if the user is already authenticated to link a credential to his account
        // We first check if the user is already authenticated by getting the session
        // And verify that the email is the same as the one in session
        const session = await getUserSession(event);
        if (session.user?.email && session.user.email !== userBody.userName) {
            throw createError({ statusCode: 400, message: 'Email not matching curent session' });
        }

        // If he registers a new account with credentials
        return z.object({
            // we want the userName to be a valid email
            userName: z.string().email(),
        }).parse(userBody);
    },
    async onSuccess(event, { credential, user }) {
        // The credential creation has been successful
        // We need to create a user if it does not exist
        const db = useDatabase(event);

        const dbUser = await db.get<User>(SQL`SELECT * FROM users WHERE userName = ${user.userName}`);

        if (!dbUser) {
            throw createError({ statusCode: 400, message: 'User not found' });
        }

        await db.get(SQL`
INSERT INTO passkeys (id, userId, publicKey, counter, backedUp, transports)
    VALUES (
        ${credential.id},
        ${dbUser.id},
        ${credential.publicKey},
        ${credential.counter},
        ${credential.backedUp},
        ${JSON.stringify(credential.transports)}
    );`);

        await setUserSession(event, {
            user: {
                id: dbUser.id,
            },
            loggedInAt: Date.now(),
        });
    },
});
