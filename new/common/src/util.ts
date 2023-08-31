export function identity<T>(value: T): T {
    return value;
}

export function parseIntOrThrow(value: string, radix?: number): number {
    if (radix != null && (radix < 2 || radix > 36)) {
        throw new Error(`invalid radix ${radix} - must be between 2 and 36 (inclusive)`);
    }
    const parsed = parseInt(value, radix);
    if (isNaN(parsed)) {
        throw new Error("parsed value is NaN");
    }
    return parsed;
}

export function parseBool(value: unknown): boolean {
    switch (typeof value) {
        case "boolean":
            return value;
        case "string":
            value = value.toLowerCase();
            if (value === "true" || value === "1" || value === "yes") {
                return true;
            }
            if (value === "false" || value === "0" || value === "no") {
                return false;
            }
            throw new Error(`unknown boolean constant: ${value}`);
        case "number":
            return value != 0;
        default:
            throw new Error(`Cannot convert value ${value} to a boolean`);
    }
}