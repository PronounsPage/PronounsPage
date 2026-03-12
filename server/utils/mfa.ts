import type { Database } from '#server/db.ts';
import {
    findAuthenticatorsByUser,
    invalidateAuthenticator,
} from '#server/express/user.ts';
import type { UserRow } from '#server/express/user.ts';

export type UserMfa<T> = T & {
    mfa: boolean;
    mfaRequired?: boolean;
    authenticated?: boolean;
};

export const addMfaInfo = async <T extends Pick<UserRow, 'id'>>(
    db: Database,
    user: T,
    guard = false,
): Promise<UserMfa<T>> => {
    const auths = await findAuthenticatorsByUser(db, user, 'mfa_secret');
    const userMfa: UserMfa<T> = {
        ...user,
        mfa: auths.length > 0,
    };
    if (auths.length && guard) {
        userMfa.mfaRequired = true;
        userMfa.authenticated = false;
    }
    return userMfa;
};

export const disableMfa = async (db: Database, user: Pick<UserRow, 'id'>) => {
    for (const authenticator of [
        ...(await findAuthenticatorsByUser(db, user, 'mfa_secret')),
        ...(await findAuthenticatorsByUser(db, user, 'mfa_recovery')),
    ]) {
        await invalidateAuthenticator(db, authenticator.id);
    }
};
