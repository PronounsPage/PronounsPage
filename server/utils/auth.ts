import type { H3Event } from 'h3';

import { isGrantedForUser, PermissionAreas } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import { getLocale } from '~~/server/data.ts';
import jwt from '~~/server/jwt.ts';

export type IsGrantedFn = (area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode | '*') => boolean;

export const useAuthentication = async (event: H3Event) => {
    let rawUser = undefined;

    const authorizationHeader = getHeader(event, 'authorization');
    if (authorizationHeader && authorizationHeader.startsWith('Bearer ')) {
        rawUser = await jwt.validate<User>(getLocale(event), authorizationHeader.substring(7));
    } else {
        const tokenCookie = getCookie(event, 'token');
        if (tokenCookie && tokenCookie !== 'null') {
            rawUser = await jwt.validate<User>(getLocale(event), tokenCookie);
        }
    }

    const user = rawUser?.authenticated ? rawUser : null;
    const requestedLocale = getLocale(event);
    const isGranted: IsGrantedFn = (area = PermissionAreas.Null, locale = requestedLocale) => {
        if (!user) {
            return false;
        }
        return Array.isArray(area)
            ? area.some((area) => isGrantedForUser(user, locale, area))
            : isGrantedForUser(user, locale, area);
    };
    return { rawUser, user, isGranted };
};

export const checkPermission = (isGranted: IsGrantedFn, area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode | '*') => {
    if (!isGranted(area, locale)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }
};
