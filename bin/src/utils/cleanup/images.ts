import '#server/setup.ts';

export const validateIds = (type: string, data: Record<string, boolean>, expectedMinimumSize: number = 0): void => {
    console.log(`${type}: ${Object.keys(data).length}`);

    if (Object.keys(data).length <= expectedMinimumSize) {
        throw new Error('List of ids has unexpectedly few items!');
    }

    const invalidKeys = [];
    for (const key of Object.keys(data)) {
        if (!key.match(/^[A-Z0-9]{26}$/)) {
            invalidKeys.push(key);
        }
    }

    if (invalidKeys.length) {
        console.warn(`${invalidKeys.length} invalid ${type} keys: ${invalidKeys.join(', ')}`);
        if (invalidKeys.length > 10) {
            throw new Error('Too many invalid keys');
        }
    }
};
