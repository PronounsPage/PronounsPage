import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';
import { issueAuthentication } from '#server/express/user.ts';
import type { UserRow } from '#server/express/user.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user, rawUser } = await useAuthentication(event);
    let email = decodeURIComponent(getRouterParam(event, 'email')!);

    const canImpersonateEveryone = isGranted([PermissionAreas.Superuser, PermissionAreas.Impersonate]);
    const canImpersonateExample = isGranted([PermissionAreas.Users, PermissionAreas.Community]);
    const isExample = ['example@pronouns.page'].includes(email);

    if (!canImpersonateEveryone && !(isExample && canImpersonateExample)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    if (!email.includes('@')) {
        email = (await db.get<Pick<UserRow, 'email'>>(SQL`
            SELECT email FROM users WHERE usernameNorm = ${normaliseUsername(email)}
        `))!.email;
    }

    await auditLog(
        auditDb,
        { user, rawUser },
        'auth/impersonated',
        {
            email,
        },
    );

    return {
        token: await issueAuthentication(
            db,
            getLocale(event),
            { email },
        ),
    };
});
