import * as Sentry from '@sentry/browser';
import { importSPKI, jwtVerify } from 'jose';

import type { User } from '#shared/user.ts';
import { getUrlsForAllLocales } from '~~/app/src/domain.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export const parseUserJwt = async (token: string, locale: LocaleCode): Promise<User | null> => {
    const allLocalesUrls = getUrlsForAllLocales(locale);
    try {
        const importedPublicKey = await importSPKI(useRuntimeConfig().public.publicKey, 'RS256');
        const { payload: user } = await jwtVerify<User>(token, importedPublicKey, {
            algorithms: ['RS256'],
            audience: allLocalesUrls,
            issuer: allLocalesUrls,
        });
        return user;
    } catch (error) {
        Sentry.captureException(error);
        return null;
    }
};
