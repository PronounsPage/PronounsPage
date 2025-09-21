import type { PermissionAreas } from '#shared/helpers.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import type { IsGrantedFn } from '~~/server/utils/useAuthentication.ts';

export default (isGranted: IsGrantedFn, area?: PermissionAreas | PermissionAreas[], locale?: LocaleCode | '*') => {
    if (!isGranted(area, locale)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }
};
