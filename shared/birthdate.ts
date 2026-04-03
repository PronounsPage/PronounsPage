import { format, parse } from '@std/datetime';

import { newDate } from './helpers.ts';

import type { Config } from '~~/locale/config.ts';

const today = newDate();

export const birthdateRange = (config: Config): { min: Date; max: Date } => {
    return {
        min: new Date(1900, 0, 1),
        max: new Date(today.getFullYear() - (config.ageLimit || 13), today.getMonth(), today.getDate()),
    };
};

export const formatDate = (bd: Date | string | null): string | null => {
    if (!bd) {
        return null;
    }
    if (typeof bd === 'string') {
        return bd;
    }
    return format(bd, 'yyyy-MM-dd');
};

export const parseDate = (bd: Date | string | null): Date | null => {
    if (typeof bd !== 'string') {
        return bd;
    }
    return parse(bd, 'yyyy-MM-dd');
};
