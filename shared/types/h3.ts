import type { Database } from '#server/db.ts';
import type { PermissionAreas } from '#shared/helpers.ts';
import type { User } from '#shared/user.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

declare module 'h3' {
    interface H3EventContext {
        rawUser: User | undefined;
        user: User | null;
        isGranted: (area?: PermissionAreas, locale?: LocaleCode) => boolean;
        db: Database;
        auditDb: Database;
    }
}

export default {};
