import SQL from 'sql-template-strings';

import { getLocale } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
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

    if (!email.includes('@')) {
        email = (await db.get<Pick<UserRow, 'email'>>(SQL`
            SELECT email FROM users WHERE usernameNorm = ${Normalise.username(email)}
        `))!.email;
    }

    await auditLog(
        event,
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
