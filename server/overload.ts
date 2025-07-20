import { newDate } from '~~/shared/helpers.ts';

const overloadPeriods: Record<string, number[][]> = {
    // en: [[15, 24]],
    // pl: [[0, 24]],
};

export default (locale: string, timestamp: Date = newDate()) => {
    if (overloadPeriods[locale] === undefined) {
        return false;
    }

    for (const [periodStart, periodEnd] of overloadPeriods[locale]) {
        if (timestamp.getUTCHours() >= periodStart && timestamp.getUTCHours() < periodEnd) {
            return true;
        }
    }

    return false;
};
