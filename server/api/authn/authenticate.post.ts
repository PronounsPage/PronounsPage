import SQL from 'sql-template-strings';

import type { User } from '#shared/user';

export default defineWebAuthnAuthenticateEventHandler({
    // Optionally, we can prefetch the credentials if the user gives their userName during login
    async allowCredentials(event, userName) {
        const db = useDatabase(event);
        const credentials = await db.all<WebAuthn[]>(SQL`SELECT * FROM passkeys WHERE userId = (SELECT id FROM users WHERE userName = ${userName})`);
        // If no credentials are found, the authentication cannot be completed
        if (!credentials.length) {
            throw createError({ statusCode: 400, message: 'User not found' });
        }

        // If user is found, only allow credentials that are registered
        // The browser will automatically try to use the credential that it knows about
        // Skipping the step for the user to select a credential for a better user experience
        return credentials[0];
        // example: [{ id: '...' }]
    },
    async getCredential(event, credentialId) {
        const db = useDatabase(event);
        // Look for the credential in our database
        const credential = await db.get<WebAuthn>(SQL`SELECT * FROM passkeys WHERE id = ${credentialId}`);

        // If the credential is not found, there is no account to log in to
        if (!credential) {
            throw createError({ statusCode: 400, message: 'Credential not found' });
        }

        return credential;
    },
    async onSuccess(event, { credential, authenticationInfo }) {
        // The credential authentication has been successful
        // We can look it up in our database and get the corresponding user
        const db = useDatabase(event);
        const user = await db.get<User>(SQL`SELECT * FROM users WHERE id = ${credential.userId}`);

        if (!user) {
            throw createError({ statusCode: 400, message: 'User not found' });
        }

        // Update the counter in the database (authenticationInfo.newCounter)
        await db.get(SQL`UPDATE passkeys SET counter = ${authenticationInfo.newCounter} WHERE id = ${credential.id}`);

        // Set the user session
        await setUserSession(event, {
            user: {
                id: user.id,
            },
            loggedInAt: Date.now(),
        });
    },
});
