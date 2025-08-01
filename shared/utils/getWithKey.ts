import type { WithKey } from '~~/shared/utils/entriesWithKeys.ts';

export default <T>(record: Record<string, T> | undefined, key: string | undefined): WithKey<T> | undefined => {
    if (key === undefined || record?.[key] === undefined) {
        return undefined;
    }
    return { ...record[key], key };
};
