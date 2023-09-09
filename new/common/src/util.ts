export function identity<T>(value: T): T {
    return value;
}
// This is unnecessarily typed but I don't really care, it works doesn't it?
export function toLowerCase<S extends string>(value: S): Lowercase<S> {
    return value.toLowerCase() as Lowercase<S>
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