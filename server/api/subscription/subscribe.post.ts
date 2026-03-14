import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import { getLocale } from '#server/data.ts';
import { validateEmail } from '#server/utils/user.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    const body = await readBody(event);
    const email = (body.email || '').toLowerCase();
    if (
        !email ||
        !(await validateEmail(email)) ||
        !['census'].includes(body.type)
    ) {
        throw createError({
            statusCode: 400,
            statusText: 'Bad request',
        });
    }

    const locale = getLocale(event);

    const existing = await db.get<{ c: number }>(SQL`
            SELECT COUNT(*) as c FROM subscriptions WHERE email = ${email}
        `);

    if (existing!.c === 0) {
        await db.get(SQL`INSERT INTO subscriptions (id, locale, type, email) VALUES
                (${ulid()}, ${locale}, ${body.type}, ${email})`);
        await auditLog(auditDb, { user, rawUser }, 'subscription/subscribed', {
            locale,
            type: body.type,
            email,
        });
    }

    return 'Subscribed';
});
