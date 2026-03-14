import speakeasy from 'speakeasy';

import { getLocale, loadTranslator } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);

    if (!user || user.mfa) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const translator = await loadTranslator(getLocale(event));

    const secret = speakeasy.generateSecret({
        length: 16,
        name: translator.translate('title'),
    });

    return secret;
});
