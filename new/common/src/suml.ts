import * as SumlImpl from "suml";

declare module "suml";

console.log(SumlImpl);
const instance = new SumlImpl.default();

/**
 * Parse a string containing SUML markup to a value.
 * @param value
 */
export function parse(value: string): unknown {
    return instance.parse(value);
}
/**
 * Dumps/serializes a value as SUML.
 * @param value
 */
export function dump(value: unknown): string {
    return instance.dump(value);
}
